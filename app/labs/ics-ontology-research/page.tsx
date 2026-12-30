import IcsOntologyPoster from "@/components/labs/ics-ontology-research/ics-ontology-poster"
import { createPageMetadata } from "@/lib/metadata"

const PAGE_DESCRIPTION =
    "Interactive research poster presented at the Harvard National Collegiate Research Conference (NCRC) 2020 on modeling ICS vulnerabilities, exploits, and operational impact using RDF/OWL ontologies and SPARQL."

export const metadata = createPageMetadata({
    title: "Securing Industrial Control Systems using Ontologies",
    description: PAGE_DESCRIPTION,
    path: "/labs/ics-ontology-research/",
})

export default function IcsSecurityOntologiesPage() {
    return <IcsOntologyPoster />
}
