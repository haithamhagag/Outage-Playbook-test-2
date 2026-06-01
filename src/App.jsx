import { useState, useCallback } from "react";

const BG = "#0D0B2E", CARD = "#131238", NAV = "#080620";
const TEAL = "#00D7BE", PURP = "#7755BB", DIM = "#8080AA", WHITE = "#FFFFFF";
const PHASES = [
  { key:"prep", label:"Preparation", color:"#5545AA", accent:"#7766DD", desc:"All planning, coordination, and documentation activities — typically initiated up to 1 year in advance." },
  { key:"exec", label:"Execution",   color:"#1A5577", accent:"#2299CC", desc:"On-site activities during the outage window: daily execution, shift management, reporting, and real-time problem solving." },
  { key:"clos", label:"Closure",     color:"#1A5535", accent:"#22AA66", desc:"Post-outage wrap-up: final reports, equipment handover, tool demobilisation, timesheet approval, and invoicing." },
];

const INIT_TEAMS = [{"name":"Fact Finder","icon":"search","color":"#CC5508","prep":{"story":"Reviews the OPR to identify outage type (CI / HGPI / MO / Opportunistic). Downloads the fact-finding checklist from SharePoint, reviews historical PCMs and ERs from eFRW, and attends the kickoff meeting to document required scope and recommendations.","inputs":"OPR (outage type, schedule, scope), fact-finding checklist, old PCMs & ERs, historical fact-finding reports (eFRW)","tools":"Fact-Finding SharePoint, eFRW, SAP, PGService, Global Part Catalogue, Z-Drive","outputs":"Comments on revised documents"},"exec":{"story":"Executes assigned inspection scope on-site. Coordinates priorities with the Site Lead, produces daily outage reports, and opens PCMs based on findings. Provides recommendations to the assembly team.","inputs":"Coordination notes from Site Lead, safety induction documents","tools":"Borescope, cap probe, vernier caliper, marker pens, camera, laser meter, PCM portal, SharePoint portal, torch, measuring tape","outputs":"Outage daily report, findings list, PCMs"},"clos":{"story":"Compiles the final fact-finding report covering all protocols, findings, and recommendations. Sends the report to back-office for review, then to the PM, then to the customer. Updates and closes all open PCMs.","inputs":"All execution phase outputs (protocols, findings, PCMs)","tools":"eFRW, MySPGI (timesheet submission)","outputs":"Final outage report"}},{"name":"Commissioning Engineer","icon":"settings","color":"#2266AA","prep":{"story":"Coordinates with O&M to obtain the commissioning plan and PTW. Collects plant/unit history, identifies ongoing maintenance activities, and aligns cold and hot commissioning sequences in advance.","inputs":"Commissioning plan, PTW, O&M report on plant/unit history","tools":"SAP","outputs":"Aligned commissioning plan (internal coordination)"},"exec":{"story":"Acts as the daily O&M liaison on-site. Coordinates with mechanical, electrical, and I&C engineers to resolve issues. Manages additional scope post-modification, combustion tuning, logic changes, and escalates issues to back-office.","inputs":"O&M daily updates, back-office engineering guidance","tools":"IGV/VGV angle gauge, vernier caliper, GT controller, AVO meter, screwdrivers","outputs":"Daily report / mail to Planner, Site Lead, and engineering team"},"clos":{"story":"Leads turbine start-up, grid synchronisation, and machine behaviour verification. Ensures full system integration, performs final handover to the customer, and submits commissioning report.","inputs":"All commissioning execution reports","tools":"eFRW, MySPGI (timesheet submission)","outputs":"Commissioning report to PM"}},{"name":"Planner","icon":"clipboard","color":"#6644AA","prep":{"story":"Receives contract, DPTI, and IOPM to define outage scope. Extracts new PCMs not in the DPTI, builds the schedule in MS Project, generates the manpower list, creates service appointments in Salesforce, prepares the OPR, and opens Sortmenti for the tool and consumable list. Hosts the kickoff meeting and finalises the EOPM approximately one year ahead.","inputs":"Contract, IOPM, DPTI, PCM list, checklist, Sortmenti","tools":"eChecklist, MS Projects, Salesforce, SAP, PCM system, TCTP, Siemops, SDP","outputs":"OPR (scope, schedule, manpower list, tools & consumables list), service appointments on Salesforce"},"exec":{"story":"Visits the site to monitor progress, updates the schedule and manpower list, and publishes weekly progress reports. Participates in daily problem-solving meetings and highlights EHS and quality concerns.","inputs":"Site progress reports, spare parts arrival dates, PCM replies from engineering","tools":"MS Project","outputs":"Updated schedule and manpower list"},"clos":{"story":"Prepares the final progress report and closes all service appointments on Salesforce. Calculates utilisation rates and overtime hours, submits the monthly hours forecast, and sends utilisation data to Field Service Managers.","inputs":"Progress and commissioning reports from site","tools":"Salesforce, MySPGI","outputs":"Final progress reports, utilisation report"}},{"name":"Resource Planner","icon":"users","color":"#1A8870","prep":{"story":"Receives service appointments created by the Planner in Salesforce. Matches demand against available resources, approves allocations, resolves any gaps through overseas delegations, and reports the allocation status back to PMs.","inputs":"Service appointments (Salesforce)","tools":"Salesforce","outputs":"Allocation status report to PMs"},"exec":{"story":"Monitors manpower changes during the live outage and replans dynamically based on the current situation — filling gaps and updating allocations as new needs arise.","inputs":"Additional manpower needs or changes from the Project Planner","tools":"Salesforce","outputs":"PM notification for every manpower change"},"clos":{"story":"Closes all service appointments on Salesforce. Compiles actual vs. planned hours, calculates utilisation rates, and sends the final utilisation and overtime report to Field Service Managers.","inputs":"Hours worked data from field service","tools":"Salesforce, MySPGI (actual vs. planned hours)","outputs":"Utilisation rates, actual hours, and hours forecast to Field Service Managers"}},{"name":"Specialist","icon":"tool","color":"#CC3308","prep":{"story":"Receives project instructions and outage assignment from the Site Lead. Confirms shift assignment (day or night), ensures all personal hand tools are ready, and submits any special tool requests required for the specific speciality.","inputs":"Project instructions (accommodation, travel, outage date, scope, team, tools), outage stick, OPR","tools":"N/A (coordination only)","outputs":"Special tool requests (if required)"},"exec":{"story":"Executes specialised technical tasks as directed by the Shift Lead. Reads relevant datasheets, performs dismantling and reassembly per speciality, fills in protocols for each part worked on, and submits a detailed daily activity report.","inputs":"Task instructions from Shift Lead, required documents and drawings","tools":"Basic tools (wrenches, screwdrivers), special tools (e.g. roller coaster), SAP","outputs":"Detailed daily task report, filled protocols, assembled parts"},"clos":{"story":"Reports any problems encountered and flags any damaged tools to the Site Lead. Hands over all completed and filled protocols, confirms housekeeping of the work area, and submits the final timesheet.","inputs":"N/A","tools":"MySPGI (timesheet submission)","outputs":"Filled protocols handed to Site Lead, assembled parts confirmed"}},{"name":"CME2","icon":"wand","color":"#1A8870","prep":{"story":"Receives project instructions and outage assignment. Confirms shift assignment, verifies that all required tools are available, checks tool calibration status, and reads all relevant protocols stored in the outage stick.","inputs":"Project instructions (accommodation, travel, outage date, scope, team, tools), outage stick","tools":"N/A","outputs":"Calibration status confirmation"},"exec":{"story":"Executes assigned tasks as directed by the Shift Lead. Responsible for machine closure and opening procedures. Reports all completed tasks and any issues encountered back to site management at the end of each shift.","inputs":"Task instructions from Shift Lead, required documents and drawings","tools":"Basic tools (wrenches, screwdrivers), special tools (e.g. roller coaster), SAP","outputs":"Detailed daily task report, end-of-shift handover notes to Shift Lead"},"clos":{"story":"Reports any problems encountered and flags any damaged tools. Closes the machine per procedure, submits the part assembly protocol, performs housekeeping of the work area, and submits the final timesheet.","inputs":"N/A","tools":"MySPGI (timesheet submission)","outputs":"Filled protocols handed to Site Lead, assembled parts confirmed"}},{"name":"Shift Lead","icon":"building-factory","color":"#2266AA","prep":{"story":"Assists the Site Lead in reviewing tool readiness and site conditions. Attends the OPR review meeting, assesses scaffolders and helpers, checks compatibility of consumables, and attends the kickoff meeting. Reviews all documents alongside the Site Lead.","inputs":"OPR, project instructions, manpower list, outage stick","tools":"SAP","outputs":"Comments and concerns raised during OPR review"},"exec":{"story":"Issues a daily shift turnover to the Site Lead detailing all shift activities and decisions. Coordinates across all departments, manages spare parts flow, supervises CME2 and Specialists, and determines activity priorities for each shift.","inputs":"Daily task instructions from Site Lead","tools":"Basic tools, wrenches, screwdrivers, special tools, SAP","outputs":"Daily shift activity report to Site Lead"},"clos":{"story":"Issues a final update covering all findings and spare parts consumed during the outage. Supports the Site Lead in the demobilisation of all personnel and tools after outage completion.","inputs":"N/A","tools":"MySPGI (timesheet submission)","outputs":"Final shift summary, support for demobilisation"}},{"name":"Site Lead","icon":"map-pin","color":"#AA2266","prep":{"story":"Single point of contact for the entire outage. Reads the OPR for PCMs and SSOLs. Reviews DPTI, verifies all documents with the Shift Lead, prepares risk assessment, checks accommodation, site certificates, and customer tools. Requests spare parts ahead of time and attends the kickoff meeting.","inputs":"OPR, outage stick, project instructions, manpower list, spare parts list, contact list","tools":"SAP","outputs":"Risk assessment, site readiness confirmation"},"exec":{"story":"Hosts all daily meetings (internal, customer-facing, and task-assignment). Follows the schedule, highlights delays, manages lay-down of parts, tools, and insulation. Prepares spare parts for findings, coordinates all on-site activities, and liaises with all teams.","inputs":"Daily reports from all on-site teams, lists of needed spare parts and additional tools","tools":"eFRW","outputs":"Daily site report"},"clos":{"story":"Responsible for full demobilisation of all personnel. Reviews assembly and disassembly reports against drawings, compiles the used spare parts list, reports damaged tools to PM, submits the final report on eFRW, and performs handover to the Commissioning Engineer.","inputs":"N/A","tools":"MySPGI (timesheet submission)","outputs":"Final report on eFRW, handover to commissioning"}},{"name":"Tooling Center","icon":"box","color":"#BB2222","prep":{"story":"Receives the tool list from the PM or Planner. Prepares all tools through cleaning, visual inspection, and calibration. Creates a quotation for the PM, checks the outage schedule for tool overlaps with other outages, aligns prices from Siemops, and ships tools to site.","inputs":"Tool list from PM, OPR, inspection documents, calibration documents, tool request from PM","tools":"TCTP (Tool Control Tracking Platform), SAP, Smart Center (inspection), shared calibration folder","outputs":"Tools shipped to site"},"exec":{"story":"Mobilises tools one to two weeks before outage start. Fulfils additional orders driven by scope changes. Performs on-site recalibration when problems arise. Assigns a dedicated tool coordinator on-site to manage all tool in/out movements.","inputs":"N/A (reacts to on-site requests)","tools":"TCTP (Tool Control Tracking Platform)","outputs":"Daily tool status report"},"clos":{"story":"Begins demobilisation before the outage ends — tools can be shipped back one by one. Inspects all returned tools, repairs or packs each to storage, charges any damaged or missing tools to the project, and may negotiate tool retention agreements for imminent follow-on outages.","inputs":"N/A","tools":"TCTP (Tool Control Tracking Platform)","outputs":"Tool damage report sent to PM"}},{"name":"Commercial","icon":"briefcase","color":"#887722","prep":{"story":"Domestic: collects WBS and project data to create the project in MySPGI. Overseas: prepares PATAC sheet (Egypt vs. destination tax comparison), runs cost estimates, negotiates and signs the contract, receives the PO, then creates the WBS and sales order in MySPGI.","inputs":"Domestic: WBS, project data | Overseas: PATAC sheet, project data, purchase order","tools":"SAP, MySPGI (hours), SAP (costs)","outputs":"Domestic: project created in MySPGI | Overseas: estimates, offer, contract, WBS, sales order"},"exec":{"story":"Monitors actual hours during the outage as uploaded by field service to MySPGI. Reviews for accuracy and coordinates with the PM if any additional scope affects cost or billing.","inputs":"Timesheets uploaded by field service","tools":"MySPGI","outputs":"Revised and approved timesheets"},"clos":{"story":"Field service submits final hours; the Commercial team and the Field Service Manager review and approve. For overseas projects, Commercial issues the invoices to the customer after final approval.","inputs":"Final timesheets from field service","tools":"MySPGI","outputs":"Domestic: approved timesheet | Overseas: approved timesheet + customer invoice"}},{"name":"Tooling Center (Commercial)","icon":"package","color":"#CC6622","prep":{"story":"Works within the Tooling Center to prepare commercial tool quotations. Aligns tool availability against the outage schedule, identifies overlap with other outages, sources prices from Siemops, and sends the formal offer to the PM.","inputs":"Tool list from Planner/PM, outage schedule","tools":"SAP, Siemops","outputs":"Formal offer sent to PM, initial quotations"},"exec":{"story":"Coordinates with the PM on any additional tools required as scope changes during the outage. Updates quotations accordingly and ensures all commercial records reflect the latest tool orders.","inputs":"N/A","tools":"SAP","outputs":"Updated quotations"},"clos":{"story":"Actualises the outage duration to calculate the final rental period. Assesses any damaged tools reported, communicates final charges and payment details to the customer through the PM, and issues the final quotation.","inputs":"Damaged tools report from Tooling Center","tools":"SAP","outputs":"Final quotation"}}];

const ss = (obj) => ({ ...obj });

function EditableField({ value, onChange, editing, multiline = false, style = {} }) {
  if (!editing) return <span style={style}>{value}</span>;
  if (multiline) {
    return (
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{
          width: "100%", background: "rgba(255,255,255,0.07)", border: "1px solid " + TEAL,
          color: WHITE, borderRadius: 4, padding: "6px 8px", fontSize: "inherit",
          lineHeight: "inherit", fontFamily: "inherit", resize: "vertical", minHeight: 60,
          boxSizing: "border-box", outline: "none", ...style
        }}
      />
    );
  }
  return (
    <input
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{
        width: "100%", background: "rgba(255,255,255,0.07)", border: "1px solid " + TEAL,
        color: WHITE, borderRadius: 4, padding: "4px 8px", fontSize: "inherit",
        fontFamily: "inherit", outline: "none", boxSizing: "border-box", ...style
      }}
    />
  );
}

function TeamIcon({ name, size = 20, color = WHITE }) {
  const icons = {
    search: "ti-search", settings: "ti-settings", clipboard: "ti-clipboard",
    users: "ti-users", tool: "ti-tool", wand: "ti-wand", "building-factory": "ti-building-factory-2",
    "map-pin": "ti-map-pin", box: "ti-box", briefcase: "ti-briefcase", package: "ti-package"
  };
  return <i className={`ti ${icons[name] || "ti-circle"}`} style={{ fontSize: size, color, flexShrink: 0 }} aria-hidden="true" />;
}

export default function App() {
  const [teams, setTeams] = useState(INIT_TEAMS);
  const [page, setPage] = useState({ type: "home" });
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  const updateTeam = useCallback((ti, phaseKey, field, value) => {
    setTeams(prev => {
      const next = prev.map((t, i) => i !== ti ? t : {
        ...t, [phaseKey]: { ...t[phaseKey], [field]: value }
      });
      return next;
    });
    setSaved(false);
  }, []);

  const updateTeamName = useCallback((ti, value) => {
    setTeams(prev => prev.map((t, i) => i !== ti ? t : { ...t, name: value }));
    setSaved(false);
  }, []);

  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  const navStyle = {
    display: "flex", alignItems: "center", background: NAV,
    borderBottom: `2px solid #E07818`, position: "sticky", top: 0, zIndex: 10,
    flexShrink: 0
  };
  const navBtnBase = (active, col) => ({
    flex: 1, padding: "8px 4px", textAlign: "center", cursor: "pointer",
    background: active ? (col || PURP) : "transparent",
    color: active ? WHITE : DIM, fontSize: 11, fontWeight: active ? 700 : 400,
    border: "none", borderRight: `1px solid rgba(255,255,255,0.05)`, fontFamily: "inherit",
    transition: "background 0.15s"
  });

  function renderHome() {
    return (
      <div style={{ background: BG, minHeight: "100vh", color: WHITE, fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
        {/* top accent */}
        <div style={{ height: 3, background: TEAL }} />
        {/* toolbar */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", background: "#0A0820", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <span style={{ fontSize: 11, color: DIM }}>Power Plant Outage Playbook</span>
          <span style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
            <button onClick={() => setEditing(e => !e)} style={{ padding: "5px 14px", background: editing ? TEAL : "transparent", color: editing ? "#000" : TEAL, border: `1px solid ${TEAL}`, borderRadius: 4, cursor: "pointer", fontSize: 11, fontWeight: 600 }}>
              {editing ? "✓ Editing ON" : "✎ Edit Content"}
            </button>
            {editing && <button onClick={handleSave} style={{ padding: "5px 14px", background: saved ? "#22AA55" : PURP, color: WHITE, border: "none", borderRadius: 4, cursor: "pointer", fontSize: 11 }}>{saved ? "Saved!" : "Save"}</button>}
          </span>
        </div>

        <div style={{ padding: "32px 40px 0" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <h1 style={{ fontSize: 32, fontWeight: 700, margin: 0, color: WHITE, lineHeight: 1.2 }}>Power Plant<br/>
                <span style={{ color: TEAL }}>Planned Outage</span><br/>
                Interactive Guide
              </h1>
              <p style={{ color: DIM, marginTop: 10, fontSize: 13 }}>A team-by-team walkthrough across 3 phases and 11 roles</p>
              <div style={{ height: 2, width: 200, background: TEAL, marginTop: 4 }} />
            </div>
            <div style={{ position: "relative", width: 120, height: 100 }}>
              <div style={{ position: "absolute", right: 0, top: 0, width: 100, height: 100, borderRadius: "50%", background: "#1A1850" }} />
              <div style={{ position: "absolute", right: 20, top: 15, width: 60, height: 60, borderRadius: "50%", background: "rgba(0,215,190,0.15)" }} />
              <div style={{ position: "absolute", right: 35, top: 30, width: 30, height: 30, borderRadius: "50%", background: TEAL, opacity: 0.7 }} />
            </div>
          </div>

          {/* Phase cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginTop: 32 }}>
            {PHASES.map(ph => (
              <div key={ph.key} onClick={() => setPage({ type: "phase", phase: ph.key })}
                style={{ background: ph.color, border: `1px solid ${ph.accent}`, borderRadius: 8, padding: "20px 16px 14px", cursor: "pointer", transition: "transform 0.15s" }}
                onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
                onMouseLeave={e => e.currentTarget.style.transform = "none"}>
                <div style={{ textAlign: "center", marginBottom: 10 }}>
                  {ph.key === "prep" && <i className="ti ti-clipboard-list" style={{ fontSize: 28, color: "#AABBFF" }} />}
                  {ph.key === "exec" && <i className="ti ti-bolt" style={{ fontSize: 28, color: "#FFEE44" }} />}
                  {ph.key === "clos" && <i className="ti ti-circle-check" style={{ fontSize: 28, color: "#44EE88" }} />}
                </div>
                <div style={{ textAlign: "center", fontWeight: 700, fontSize: 15 }}>{ph.label}</div>
                <div style={{ textAlign: "center", color: "rgba(255,255,255,0.6)", fontSize: 11, marginTop: 4 }}>
                  {ph.key === "prep" ? "Plan & Coordinate" : ph.key === "exec" ? "Perform & Monitor" : "Report & Close"}
                </div>
                <div style={{ textAlign: "center", color: TEAL, fontSize: 11, fontWeight: 600, marginTop: 16 }}>TAP TO EXPLORE</div>
              </div>
            ))}
          </div>

          {/* Teams */}
          <div style={{ marginTop: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
              <span style={{ fontWeight: 700, fontSize: 14 }}>11 Teams Involved</span>
              <div style={{ flex: 1, height: 1, background: TEAL, opacity: 0.4 }} />
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, paddingBottom: 24 }}>
              {teams.map((t, ti) => (
                <div key={ti} style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 10px", background: CARD, border: `1px solid ${t.color}`, borderRadius: 20, cursor: "pointer", fontSize: 12 }}
                  onClick={() => setPage({ type: "team", ti, phase: "prep" })}>
                  <TeamIcon name={t.icon} size={13} color={t.color} />
                  <span>{t.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ textAlign: "center", padding: "10px 0", color: DIM, fontSize: 10, borderTop: `1px solid rgba(255,255,255,0.06)` }}>
          Siemens Energy – Gas Services  |  Planned Outage Task Force Guide  |  2026
        </div>
      </div>
    );
  }

  function renderPhaseOverview(phaseKey) {
    const ph = PHASES.find(p => p.key === phaseKey);
    const others = PHASES.filter(p => p.key !== phaseKey);
    return (
      <div style={{ background: BG, minHeight: "100vh", color: WHITE, fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
        <div style={{ height: 3, background: ph.color }} />
        {/* toolbar */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 16px", background: "#0A0820", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <button onClick={() => setEditing(e => !e)} style={{ padding: "4px 12px", background: editing ? TEAL : "transparent", color: editing ? "#000" : TEAL, border: `1px solid ${TEAL}`, borderRadius: 4, cursor: "pointer", fontSize: 11, fontWeight: 600 }}>
            {editing ? "✓ Editing ON" : "✎ Edit"}
          </button>
          {editing && <button onClick={handleSave} style={{ padding: "4px 12px", background: saved ? "#22AA55" : PURP, color: WHITE, border: "none", borderRadius: 4, cursor: "pointer", fontSize: 11 }}>{saved ? "Saved!" : "Save"}</button>}
        </div>
        {/* nav */}
        <div style={navStyle}>
          <button style={navBtnBase(false)} onClick={() => setPage({ type: "home" })}>Home</button>
          {others.map(o => (
            <button key={o.key} style={navBtnBase(false)} onClick={() => setPage({ type: "phase", phase: o.key })}>{o.label}</button>
          ))}
        </div>

        <div style={{ padding: "16px 32px" }}>
          <div style={{ color: DIM, fontSize: 11, marginBottom: 4 }}>PHASE {PHASES.findIndex(p => p.key === phaseKey)+1} OF 3</div>
          <h2 style={{ fontSize: 22, fontWeight: 700, margin: "0 0 6px", color: WHITE }}>{ph.label} Phase</h2>
          <p style={{ color: DIM, fontSize: 12, margin: "0 0 4px" }}>{ph.desc}</p>
          <p style={{ color: DIM, fontSize: 11, margin: "0 0 16px" }}>Select a team below to view their full story:</p>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
            {teams.map((t, ti) => (
              <div key={ti} onClick={() => setPage({ type: "team", ti, phase: phaseKey })}
                style={{ background: CARD, borderRadius: 6, overflow: "hidden", cursor: "pointer", border: "1px solid rgba(255,255,255,0.05)", transition: "transform 0.15s" }}
                onMouseEnter={e => e.currentTarget.style.transform = "translateY(-1px)"}
                onMouseLeave={e => e.currentTarget.style.transform = "none"}>
                <div style={{ background: t.color, padding: "8px 10px", display: "flex", alignItems: "center", gap: 8 }}>
                  <TeamIcon name={t.icon} size={14} color={WHITE} />
                  <span style={{ fontWeight: 700, fontSize: 12 }}>{t.name}</span>
                </div>
                <div style={{ padding: "8px 10px" }}>
                  <p style={{ color: DIM, fontSize: 11, lineHeight: 1.5, margin: "0 0 8px" }}>{t[phaseKey].story.slice(0,110)}…</p>
                  <span style={{ color: TEAL, fontSize: 11, fontWeight: 600 }}>VIEW &gt;</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ textAlign: "center", padding: "10px 0", color: DIM, fontSize: 10, borderTop: `1px solid rgba(255,255,255,0.06)`, marginTop: 16 }}>
          Siemens Energy – Gas Services  |  {ph.label} Phase Overview
        </div>
      </div>
    );
  }

  function renderTeamPage(ti, phaseKey) {
    const t = teams[ti];
    const d = t[phaseKey];
    const ph = PHASES.find(p => p.key === phaseKey);
    const otherPhases = PHASES.filter(p => p.key !== phaseKey);
    const update = (field, val) => updateTeam(ti, phaseKey, field, val);

    const sectionCard = (label, icon, borderCol, labelCol, field) => (
      <div style={{ flex: 1, background: CARD, borderRadius: 6, border: `1px solid ${borderCol}`, borderLeft: `3px solid ${borderCol}`, overflow: "hidden" }}>
        <div style={{ padding: "8px 12px 4px", display: "flex", alignItems: "center", gap: 6 }}>
          <i className={`ti ti-${icon}`} style={{ fontSize: 13, color: labelCol }} />
          <span style={{ color: labelCol, fontWeight: 700, fontSize: 11, letterSpacing: 0.5 }}>{label}</span>
        </div>
        <div style={{ height: 1, background: borderCol, opacity: 0.4, margin: "0 10px" }} />
        <div style={{ padding: "8px 12px 12px" }}>
          <EditableField value={d[field]} onChange={v => update(field, v)} editing={editing}
            multiline style={{ fontSize: 12, color: WHITE, lineHeight: 1.6, display: "block" }} />
        </div>
      </div>
    );

    return (
      <div style={{ background: BG, minHeight: "100vh", color: WHITE, fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
        <div style={{ height: 3, background: ph.color }} />
        {/* toolbar */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 16px", background: "#0A0820", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <span style={{ fontSize: 10, color: DIM }}>{t.name}  ›  {ph.label}</span>
          <span style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
            <button onClick={() => setEditing(e => !e)} style={{ padding: "4px 12px", background: editing ? TEAL : "transparent", color: editing ? "#000" : TEAL, border: `1px solid ${TEAL}`, borderRadius: 4, cursor: "pointer", fontSize: 11, fontWeight: 600 }}>
              {editing ? "✓ Editing ON" : "✎ Edit Content"}
            </button>
            {editing && <button onClick={handleSave} style={{ padding: "4px 12px", background: saved ? "#22AA55" : PURP, color: WHITE, border: "none", borderRadius: 4, cursor: "pointer", fontSize: 11 }}>{saved ? "Saved!" : "Save"}</button>}
          </span>
        </div>
        {/* nav */}
        <div style={navStyle}>
          <button style={navBtnBase(false)} onClick={() => setPage({ type: "home" })}>Home</button>
          <button style={navBtnBase(true, ph.color)} onClick={() => setPage({ type: "phase", phase: phaseKey })}>‹ {ph.label}</button>
          {otherPhases.map(o => (
            <button key={o.key} style={navBtnBase(false)} onClick={() => setPage({ type: "phase", phase: o.key })}>{o.label}</button>
          ))}
        </div>

        <div style={{ padding: "16px 32px 24px" }}>
          {/* Team header */}
          <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 16 }}>
            <div style={{ background: t.color, borderRadius: 8, padding: 10, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <TeamIcon name={t.icon} size={24} color={WHITE} />
            </div>
            <div>
              {editing ? (
                <input value={t.name} onChange={e => updateTeamName(ti, e.target.value)}
                  style={{ fontSize: 20, fontWeight: 700, background: "rgba(255,255,255,0.08)", border: `1px solid ${TEAL}`, color: WHITE, borderRadius: 4, padding: "2px 8px", fontFamily: "inherit", outline: "none", marginBottom: 6, display: "block" }} />
              ) : (
                <h2 style={{ fontSize: 20, fontWeight: 700, margin: "0 0 6px" }}>{t.name}</h2>
              )}
              {/* Phase switcher pills */}
              <div style={{ display: "flex", gap: 6 }}>
                {PHASES.map(p => (
                  <button key={p.key} onClick={() => setPage({ type: "team", ti, phase: p.key })}
                    style={{ padding: "3px 10px", borderRadius: 20, border: "none", cursor: "pointer", fontSize: 10, fontWeight: 700, letterSpacing: 0.5, background: p.key === phaseKey ? p.color : "rgba(255,255,255,0.08)", color: p.key === phaseKey ? WHITE : DIM }}>
                    {p.label.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* STORY */}
          <div style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
              <i className="ti ti-book-2" style={{ fontSize: 13, color: TEAL }} />
              <span style={{ color: TEAL, fontWeight: 700, fontSize: 11, letterSpacing: 0.5 }}>STORY</span>
              <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.1)", marginLeft: 6 }} />
            </div>
            <div style={{ background: CARD, border: "1px solid rgba(255,255,255,0.08)", borderRadius: 6, padding: "12px 14px" }}>
              <EditableField value={d.story} onChange={v => update("story", v)} editing={editing}
                multiline style={{ fontSize: 13, lineHeight: 1.65, color: WHITE, display: "block" }} />
            </div>
          </div>

          {/* 3-column cards */}
          <div style={{ display: "flex", gap: 10 }}>
            {sectionCard("INPUTS", "tray-arrow-down", "#3A4888", "#E07818", "inputs")}
            {sectionCard("TOOLS", "settings-2", "#664499", "#4488CC", "tools")}
            {sectionCard("OUTPUTS", "tray-arrow-up", "#2A7A50", "#30A060", "outputs")}
          </div>
        </div>

        {/* Prev / Next */}
        <div style={{ display: "flex", justifyContent: "space-between", padding: "0 32px 12px" }}>
          {ti > 0 ? (
            <button onClick={() => setPage({ type: "team", ti: ti-1, phase: phaseKey })}
              style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 12px", background: CARD, border: `1px solid ${teams[ti-1].color}`, borderRadius: 4, color: teams[ti-1].color, cursor: "pointer", fontSize: 11, fontFamily: "inherit" }}>
              <TeamIcon name={teams[ti-1].icon} size={12} color={teams[ti-1].color} />
              &lt; {teams[ti-1].name}
            </button>
          ) : <div />}
          {ti < teams.length-1 ? (
            <button onClick={() => setPage({ type: "team", ti: ti+1, phase: phaseKey })}
              style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 12px", background: CARD, border: `1px solid ${teams[ti+1].color}`, borderRadius: 4, color: teams[ti+1].color, cursor: "pointer", fontSize: 11, fontFamily: "inherit" }}>
              {teams[ti+1].name} &gt;
              <TeamIcon name={teams[ti+1].icon} size={12} color={teams[ti+1].color} />
            </button>
          ) : <div />}
        </div>

        <div style={{ textAlign: "center", padding: "8px 0", color: DIM, fontSize: 10, borderTop: `1px solid rgba(255,255,255,0.06)` }}>
          Siemens Energy – Gas Services  |  {t.name}  |  {ph.label} Phase
        </div>
      </div>
    );
  }

  if (page.type === "home") return renderHome();
  if (page.type === "phase") return renderPhaseOverview(page.phase);
  if (page.type === "team") return renderTeamPage(page.ti, page.phase);
  return renderHome();
}
