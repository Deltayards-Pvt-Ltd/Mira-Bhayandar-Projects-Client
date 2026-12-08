import axios from "axios";

/**
 * @param {string} backendUrl
 * @param {{ name: string; email: string; phone: string; message: string; projectName?: string }} payload
 */
export async function submitLead(backendUrl, payload) {
  if (!backendUrl) {
    throw new Error("Backend not configured");
  }
  const projectName = String(payload.projectName || "").trim();
  const { data } = await axios.post(`${backendUrl}/api/lead/submit`, {
    name: payload.name.trim(),
    email: payload.email.trim(),
    phone: payload.phone.trim(),
    message: payload.message.trim(),
    ...(projectName ? { projectName } : {}),
  });

  // Best-effort CRM sync — failure must not affect primary submit result.
  // Send the website project name (not a local id). CRM matches it to a Delta project.
  const delta_crm_url = "https://api.realtechmktg.com/api/digital-lead-assignment/sync";
  try {
    const crmBody = {
      name: payload.name.trim(),
      email: payload.email.trim(),
      contact: payload.phone.trim(),
      websiteName: "Mira Bhaynandar Properties",
      ...(projectName ? { projectName } : {}),
    };
    console.log("Sending data to delta_crm:", crmBody);
    const response = await axios.post(delta_crm_url, crmBody);
    // log the response
    console.log("Response from delta_crm:", response.data);
  } catch (error) {
    console.error("Error sending data to delta_crm:", error);
  }

  return data;
}
