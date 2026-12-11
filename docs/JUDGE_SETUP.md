# Cutover: setup for judges (about 5 minutes)

Everything uses fictional sample data. No participant data is ever stored.

## You need
- An Atlassian Cloud site with Jira and Confluence (the Codegeist demo sites from `forge site provision` have both, plus Rovo).
- Site admin rights (to install the app).

## Steps
1. **Install** with the installation link from our Devpost page. Choose your site and install into **Jira**, then click **Connect Confluence** when asked (Cutover reads the protocol page in Confluence and writes tasks in Jira).
2. **Pick a Jira project** for the study (any company-managed or team-managed project you can create issues in), open it and click **Cutover** in the project sidebar.
3. Click **Load sample study** and pick a Confluence space. This creates a fictional protocol page (v1.0), 4 trial sites and 5 visit issues in the project.
4. Click **Publish sample v2.0**. (Or open the protocol page in Confluence, change the Schedule of Activities table or any criterion yourself, and publish. Cutover picks it up within a few seconds.) Review the 6 changes and the plan, then click **Approve plan** and confirm.
5. Open any **Visit** issue for site S02 (for example "Visit 3 at S02 Madrid"). If the Cutover panel is not shown yet, open the issue's app menu (the apps icon or ⋯ next to the title) and choose **Cutover** once. The panel shows that the site isn't cleared and which gates are open. Move all of site S01's Cutover tasks to Done and click **Refresh status**: S01 turns **Cleared** and the heading reads "1 of 4 sites cleared for v2.0".
6. **Rovo** (optional): open Rovo chat, choose the **Cutover Analyst** agent and ask "Which sites can run the new protocol version today?"

## Optional: MCP from an external AI client
A site or org admin turns on external exposure: in Atlassian Administration open Apps > Sites > your site > Connected apps, choose View app details on the Cutover row, and under Tools on the Details tab turn on "Expose tools to MCP-compatible apps". Then add `https://mcp.atlassian.com/forge/<app-id>` as a remote MCP server in your client (OAuth sign-in). `docs/skill.md` explains the six tools. Inside Rovo Studio, custom agents can add the Cutover tools without this step.

## If something looks empty
- No Cutover item in the project sidebar: make sure the app finished installing, then reload.
- "Could not read the protocol page": connect Confluence to the app (step 1) and check you can view the space.
- Tasks still say "Creating tasks…": issue creation runs in a queue; click **Refresh status** after a few seconds.
