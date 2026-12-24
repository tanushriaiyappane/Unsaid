import { useEffect, useRef, useState, useCallback } from "react";
import axios from "axios";

const API_BASE = "http://127.0.0.1:8000";
const MAX_HISTORY = 2000; // cap so a long-running demo session doesn't grow forever

export function useBusTelemetry(busId) {
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);
  const [connected, setConnected] = useState(false);
  const [insight, setInsight] = useState("Kiro is analyzing live telemetry...");
  const [insightLoading, setInsightLoading] = useState(false);
  const seenIds = useRef(new Set());

  useEffect(() => {
    let cancelled = false;

    const poll = async () => {
      try {
        const res = await axios.get(`${API_BASE}/bus-history/${busId}`);
        if (cancelled) return;
        const rows = res.data?.data ?? [];
        if (rows.length > 0) {
          setData(rows[0]); // most recent reading, for the live KPI panel
          setConnected(true);

          // Accumulate instead of overwrite: the API only ever returns its
          // latest N rows, so without this, history never grows past N.
          setHistory((prev) => {
            const merged = [...prev];
            for (const row of rows) {
              if (!seenIds.current.has(row.id)) {
                seenIds.current.add(row.id);
                merged.push(row);
              }
            }
            merged.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
            return merged.slice(0, MAX_HISTORY);
          });
        }
      } catch (e) {
        console.error("Sync error:", e);
        if (!cancelled) setConnected(false);
      }
    };

    poll();
    const t = setInterval(poll, 2000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [busId]);

  const fetchInsight = useCallback(async () => {
    setInsightLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/kiro-insight/${busId}`);
      setInsight(res.data.insight);
    } catch (e) {
      setInsight("Model invocation error. Check IAM permissions.");
    }
    setInsightLoading(false);
  }, [busId]);

  return { data, history, connected, insight, insightLoading, fetchInsight };
}
