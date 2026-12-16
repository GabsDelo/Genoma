const fs = require("fs");
const path = require("path");

function createJsonStorage(directory) {
  const files = {
    leads: path.join(directory, "leads.json"),
    support: path.join(directory, "support.json")
  };

  function append(collection, entry) {
    fs.mkdirSync(directory, { recursive: true });
    const file = files[collection];
    let rows = [];

    if (fs.existsSync(file)) {
      rows = JSON.parse(fs.readFileSync(file, "utf8"));
      if (!Array.isArray(rows)) {
        throw new Error("Arquivo de armazenamento invalido.");
      }
    }

    rows.push({ ...entry, id: crypto.randomUUID(), createdAt: new Date().toISOString() });
    const temporary = `${file}.${crypto.randomUUID()}.tmp`;
    fs.writeFileSync(temporary, JSON.stringify(rows, null, 2), { encoding: "utf8", mode: 0o600 });
    fs.renameSync(temporary, file);
  }

  return {
    saveLead: (lead) => append("leads", lead),
    saveSupportTicket: (ticket) => append("support", { ...ticket, status: "open" })
  };
}

module.exports = { createJsonStorage };
