# Sentinel RAG Ops - interface design

## Direction
Original Sentinel visual identity inspired by the user-approved Peach Glass references: warm charcoal, peach actions, subtle warm gradients, thin borders, rounded panels, and restrained hover transitions. Light/system themes remain supported.

The follow-up atmospheric glass implementation uses an original generated dark stone background on Documents and Retrieval only, layered translucent panels, a measured sliding navigation pill, magnetic toolbar hover, metric counters, staggered entrances, and keyboard-accessible retrieval mode choices. Motion uses CSS and browser animation frames rather than introducing an animation dependency. Respect reduced-motion settings. The Knowledge Graph retains the Sigma canvas, layouts, node/edge attributes, and interaction logic; only existing controls/panel chrome are styled.

## Layout
- Horizontal top navigation retains Documents, Retrieval, Knowledge Graph, connection status, app settings, API docs and account actions.
- Documents opens first. Live counts appear above the existing document table. The right-side upload panel is followed by a circular status distribution (completed, processing/queued, failed, and other when present), recent processing, and the existing expandable illustrative graph preview. The date is displayed at the top right.
- Existing status filters, selection, sorting, scan/retry, pipeline, refresh, filename toggle, and clear/delete remain available. The status ring uses actual status counts, not example data.
- Retrieval has a central chat and a separate query-controls panel with the current query modes, token limits, reranking, streaming, and other parameters. Existing messages and citations remain unchanged.
- Knowledge Graph changes are confined to the color, border and hover styling of existing toolbar, search and settings controls, including menus. The canvas, node/edge styles, layout algorithms, graph state, interactions, and renderer are unchanged.

## Verification
Reviewed the running UI in Chrome: Documents, live two-failed-document status, existing Failed/All filters, Retrieval settings and Knowledge Graph settings. Graph currently has no populated nodes/edges. No query or upload was submitted during visual review. No backend source or graph logic was edited. Production Vite build and TypeScript compile checked. No new raster assets shipped.
