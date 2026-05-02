import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";

const BANKING_TOPICS = [
  "Inequality",
  "Coding Decoding",
  "Circular Arrangements",
  "Linear Arrangements",
  "Blood Relations",
  "Direction Distance",
  "Syllogism",
  "Order Ranking"
];

export default function BankingPracticePage() {
  const [selectedTopic, setSelectedTopic] = useState(BANKING_TOPICS[0]);
  const [tests, setTests] = useState([]);
  const [selectedSetId, setSelectedSetId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadPracticeCatalog();
  }, []);

  const practiceTests = useMemo(() => {
    return tests.filter((set) => normalizeText(set.topic).includes(normalizeText(selectedTopic)));
  }, [tests, selectedTopic]);

  async function loadPracticeCatalog() {
    try {
      setLoading(true);
      setError("");
      const response = await api.getBankingPracticeSets();
      const sets = Array.isArray(response?.sets) ? response.sets : [];
      setTests(sets);
      setSelectedSetId(sets?.[0]?.id || "");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function startPractice() {
    if (!selectedTopic) {
      setError("Choose a topic first");
      return;
    }

    const query = new URLSearchParams({
      examTarget: "BANKING",
      topic: selectedTopic,
      setId: selectedSetId || ""
    });
    window.location.assign(`/banking/practice/run?${query.toString()}`);
  }

  return (
    <div className="grid" style={{ gap: 18 }}>
      <section className="card">
        <div className="row spread">
          <div>
            <div className="label">Banking Practice Mode</div>
            <h3>Reasoning topic practice</h3>
            <p>Pick a topic and use the imported structured question sets to practice with timer tracking and solution analysis.</p>
          </div>
          <button className="secondary" type="button" onClick={() => window.location.assign("/banking")}>
            Back to Banking Hub
          </button>
        </div>

        <div className="grid cards" style={{ marginTop: 16 }}>
          <label>
            Topic
            <select value={selectedTopic} onChange={(e) => setSelectedTopic(e.target.value)}>
              {BANKING_TOPICS.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </label>

          <label>
            Available Banking Test
            <select value={selectedSetId} onChange={(e) => setSelectedSetId(e.target.value)}>
              <option value="">Select a Banking practice set</option>
              {practiceTests.map((test) => (
                <option key={test.id} value={test.id}>
                  {test.title}
                </option>
              ))}
            </select>
          </label>

          <div className="row" style={{ alignItems: "end" }}>
            <button className="secondary" type="button" onClick={loadPracticeCatalog} disabled={loading}>
              Refresh Practice Catalog
            </button>
            <button className="primary" type="button" onClick={startPractice} disabled={loading}>
              Start Topic Practice
            </button>
          </div>
        </div>

        {error ? <p className="error">{error}</p> : null}
      </section>

    </div>
  );
}

function normalizeText(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
}