import fs from "fs";
import path from "path";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const COMPENDIUM_DIR = path.join(process.cwd(), "content", "compendium");
const MAX_RASTER_BYTES = 500 * 1024; // 500 KiB
const RASTER_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const PUBLIC_TEXT_EXTS = new Set([".svg", ".xml", ".txt"]);
const BANNED_NAMES = new Set(["degree.pdf", "ced-degree.pdf", ".ds_store"]);

const SVG_META_PATTERNS: Array<{ label: string; regex: RegExp }> = [
    { label: "SVG RDF metadata block", regex: /<rdf:rdf\b/i },
    { label: "Inkscape/Sodipodi docname metadata", regex: /sodipodi:docname\s*=/i },
    { label: "Inkscape export path metadata", regex: /inkscape:export-filename\s*=/i },
];

const TEXT_LEAK_PATTERNS: Array<{ label: string; regex: RegExp }> = [
    { label: "local workstation home path", regex: /(\/home\/ansh|\/Users\/ansh)\b/i },
    { label: "corporate or university email", regex: /[a-zA-Z0-9._%+-]+@(google\.com|drexel\.edu)\b/i },
    { label: "private key header", regex: /BEGIN [A-Z ]*PRIVATE KEY/ },
];

interface Violation {
    file: string;
    reason: string;
}

function walkFiles(dir: string): string[] {
    if (!fs.existsSync(dir)) return [];
    const results: string[] = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            results.push(...walkFiles(fullPath));
        } else if (entry.isFile()) {
            results.push(fullPath);
        }
    }
    return results;
}

function checkJpegMetadata(buf: Buffer): string[] {
    const issues: string[] = [];
    if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return issues;
    let offset = 2;
    while (offset + 4 <= buf.length) {
        if (buf[offset] !== 0xff) break;
        while (offset < buf.length && buf[offset] === 0xff) offset++;
        if (offset >= buf.length) break;
        const marker = buf[offset++];
        // SOS (0xDA) or EOI (0xD9) -> end of header segments
        if (marker === 0xda || marker === 0xd9) break;
        // Standalone markers without length
        if ((marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) continue;
        if (offset + 2 > buf.length) break;
        const segLen = buf.readUInt16BE(offset);
        if (segLen < 2 || offset + segLen > buf.length) break;
        if (marker === 0xe1) {
            const payload = buf.subarray(offset + 2, Math.min(offset + segLen, offset + 2 + 40));
            const headerStr = payload.toString("latin1");
            if (headerStr.startsWith("Exif\0\0")) {
                issues.push("contains JPEG APP1 Exif metadata segment");
            } else if (headerStr.startsWith("http://ns.adobe.com/xap/1.0/")) {
                issues.push("contains JPEG APP1 Adobe XMP metadata segment");
            }
        }
        offset += segLen;
    }
    return issues;
}

function checkPngMetadata(buf: Buffer): string[] {
    const issues: string[] = [];
    const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    if (buf.length < 8 || !buf.subarray(0, 8).equals(PNG_SIG)) return issues;
    let offset = 8;
    const forbiddenChunks = new Set(["eXIf", "tEXt", "zTXt", "iTXt"]);
    while (offset + 8 <= buf.length) {
        const length = buf.readUInt32BE(offset);
        const type = buf.subarray(offset + 4, offset + 8).toString("ascii");
        if (forbiddenChunks.has(type)) {
            issues.push(`contains PNG ${type} metadata chunk`);
        }
        if (type === "IEND") break;
        offset += 12 + length;
    }
    return issues;
}

function checkWebpMetadata(buf: Buffer): string[] {
    const issues: string[] = [];
    if (
        buf.length < 12 ||
        buf.subarray(0, 4).toString("ascii") !== "RIFF" ||
        buf.subarray(8, 12).toString("ascii") !== "WEBP"
    ) {
        return issues;
    }
    let offset = 12;
    while (offset + 8 <= buf.length) {
        const fourCC = buf.subarray(offset, offset + 4).toString("ascii");
        const chunkSize = buf.readUInt32LE(offset + 4);
        if (fourCC === "EXIF" || fourCC === "XMP ") {
            issues.push(`contains WebP ${fourCC.trim()} metadata chunk`);
        }
        offset += 8 + chunkSize + (chunkSize % 2);
    }
    return issues;
}

function main() {
    const files = walkFiles(PUBLIC_DIR);
    const violations: Violation[] = [];

    for (const fullPath of files) {
        const relPath = path.relative(process.cwd(), fullPath);
        const baseLower = path.basename(fullPath).toLowerCase();
        const ext = path.extname(fullPath).toLowerCase();

        if (BANNED_NAMES.has(baseLower) || ext === ".heic") {
            violations.push({
                file: relPath,
                reason: "banned personal/OPSEC or unsupported raw asset",
            });
            continue;
        }

        if (RASTER_EXTS.has(ext)) {
            const stat = fs.statSync(fullPath);
            if (stat.size > MAX_RASTER_BYTES) {
                violations.push({
                    file: relPath,
                    reason: `exceeds 500 KiB cap (${(stat.size / 1024).toFixed(1)} KiB)`,
                });
            }

            const buf = fs.readFileSync(fullPath);
            let metaIssues: string[] = [];
            if (ext === ".jpg" || ext === ".jpeg") {
                metaIssues = checkJpegMetadata(buf);
            } else if (ext === ".png") {
                metaIssues = checkPngMetadata(buf);
            } else if (ext === ".webp") {
                metaIssues = checkWebpMetadata(buf);
            }

            for (const reason of metaIssues) {
                violations.push({ file: relPath, reason });
            }
        }

        if (PUBLIC_TEXT_EXTS.has(ext)) {
            const text = fs.readFileSync(fullPath, "utf-8");
            if (ext === ".svg") {
                for (const { label, regex } of SVG_META_PATTERNS) {
                    if (regex.test(text)) {
                        violations.push({ file: relPath, reason: `contains ${label}` });
                    }
                }
            }
            for (const { label, regex } of TEXT_LEAK_PATTERNS) {
                if (regex.test(text)) {
                    violations.push({ file: relPath, reason: `contains ${label}` });
                }
            }
        }
    }

    const compendiumFiles = walkFiles(COMPENDIUM_DIR).filter((f) => f.endsWith(".md"));
    for (const fullPath of compendiumFiles) {
        const relPath = path.relative(process.cwd(), fullPath);
        const text = fs.readFileSync(fullPath, "utf-8");
        for (const { label, regex } of TEXT_LEAK_PATTERNS) {
            if (regex.test(text)) {
                violations.push({ file: relPath, reason: `contains ${label}` });
            }
        }
    }

    if (violations.length > 0) {
        console.error("OPSEC / Asset Hygiene Check FAILED:");
        for (const v of violations) {
            console.error(`  - ${v.file}: ${v.reason}`);
        }
        process.exit(1);
    }

    console.log(
        `✓ PASS: Public OPSEC & asset hygiene verified across ${files.length} files in public/ and ${compendiumFiles.length} notes in content/compendium/`
    );
}

main();
