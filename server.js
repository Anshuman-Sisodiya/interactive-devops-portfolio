const express = require("express");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3000;

const axios = require("axios");

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, "public")));

// Prometheus API URL (using Docker bridge gateway to reach host)
const PROMETHEUS_URL = "http://172.17.0.1:9090/api/v1/query";

app.get("/api/system-stats", async (req, res) => {
  try {
    const cpuQuery =
      '100 - (avg by (instance) (irate(node_cpu_seconds_total{mode="idle"}[5m])) * 100)';
    const ramQuery =
      "(node_memory_MemTotal_bytes - node_memory_MemAvailable_bytes) / node_memory_MemTotal_bytes * 100";
    const uptimeQuery = "time() - node_boot_time_seconds";

    const [cpuRes, ramRes, uptimeRes] = await Promise.all([
      axios.get(PROMETHEUS_URL, { params: { query: cpuQuery } }),
      axios.get(PROMETHEUS_URL, { params: { query: ramQuery } }),
      axios.get(PROMETHEUS_URL, { params: { query: uptimeQuery } }),
    ]);

    const stats = {
      cpu: parseFloat(cpuRes.data.data.result[0]?.value[1] || 0).toFixed(1),
      ram: parseFloat(ramRes.data.data.result[0]?.value[1] || 0).toFixed(1),
      uptime: parseFloat(uptimeRes.data.data.result[0]?.value[1] || 0),
    };

    res.json(stats);
  } catch (error) {
    console.error("Error fetching metrics from Prometheus:", error.message);
    res.status(503).json({ error: "Metrics unavailable" });
  }
});

// Handle SPA routing - send index.html for all requests
app.get("*", (req, res) => {
  if (req.path.startsWith("/api"))
    return res.status(404).json({ error: "Not found" });
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Portfolio server running at http://localhost:${PORT}`);
});
