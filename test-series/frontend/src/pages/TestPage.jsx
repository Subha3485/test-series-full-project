import { useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";

const EXAMS = ["SSC", "UPSC", "JEE", "GATE", "BANKING"];
const TEST_TYPES = ["FULL", "TOPIC", "DAILY", "ADAPTIVE"];

const initialSearch = new URLSearchParams(window.location.search);

export default function TestPage() {
  const [userId, setUserId] = useState("demo-user");
  const [examTarget, setExamTarget] = useState(initialSearch.get("examTarget") || "SSC");
  const [tests, setTests] = useState([]);
  const [selectedTestId, setSelectedTestId] = useState(initialSearch.get("testId") || "");
  const [testData, setTestData] = useState(null);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [startEpoch, setStartEpoch] = useState(0);
  const [analytics, setAnalytics] = useState(null);
  const [weakTopics, setWeakTopics] = useState([]);

  useEffect(() => {
    loadCatalog();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examTarget]);

  useEffect(() => {
    if (!userId) {
      return;
    }

    loadAnalytics(userId, examTarget);
  }, [userId, examTarget]);

  useEffect(() => {
    if (!testData || secondsLeft <= 0) {
      return undefined;
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [testData, secondsLeft]);

  const canSubmit = useMemo(() => testData && Object.keys(answers).length > 0, [answers, testData]);

  async function loadCatalog() {
    try {
      setError("");
      setLoading(true);
      const data = await api.getTests({ examTarget, limit: 40 });
      setTests(data);
      setSelectedTestId(initialSearch.get("testId") || data[0]?._id || "");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadAnalytics(targetUserId, targetExam) {
    try {
      const [analyticsData, weakTopicsData] = await Promise.all([
        api.getUserAnalytics(targetUserId, { examTarget: targetExam }),
        api.getWeakTopics(targetUserId)
      ]);
      setAnalytics(analyticsData);
      setWeakTopics(weakTopicsData.weakTopics || []);
    } catch (_error) {
      setAnalytics(null);
      setWeakTopics([]);
    }
  }

  async function startTest() {
    if (!selectedTestId) {
      setError("Choose a test first");
      return;
    }

    try {
      setError("");
      setLoading(true);
      const data = await api.getTestById(selectedTestId);
      setTestData(data);
      setAnswers({});
      setSecondsLeft(data.duration * 60);
      setStartEpoch(Date.now());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function updateAnswer(questionIndex, optionIndex) {
    setAnswers((prev) => ({ ...prev, [questionIndex]: optionIndex }));
  }

  async function submitTest() {
    if (!testData) {
      return;
    }

    try {
      setLoading(true);
      setError("");
      const elapsedSeconds = Math.max(0, Math.round((Date.now() - startEpoch) / 1000));
      const response = await api.submitTest({
        userId,
        testId: testData._id,
        answers,
        timeSpentSeconds: elapsedSeconds
      });

      window.location.assign(`/solution?submissionId=${response._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function formatTime(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60)
      .toString()
      .padStart(2, "0");
    const secs = (totalSeconds % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  }

  return (
    <div className="grid">
      <section className="card">
        <div className="row spread">
          <div>
            <div className="label">Exam Targeting</div>
            <h3>Personalize your prep</h3>
          </div>
          <span className="badge">MVP Phase 1 + Analytics</span>
        </div>

        {examTarget === "BANKING" ? (
          <p style={{ marginTop: 10 }}>
            Banking selected. Use the Banking hub to move into Practice Mode, Sectional Mock, or Full Mock.
          </p>
        ) : null}

        <div className="grid cards">
          <label>
            Student ID
            <input value={userId} onChange={(e) => setUserId(e.target.value.trim())} placeholder="demo-user" />
          </label>

          <label>
            Target Exam
            <select value={examTarget} onChange={(e) => setExamTarget(e.target.value)}>
              {EXAMS.map((exam) => (
                <option key={exam} value={exam}>
                  {exam}
                </option>
              ))}
            </select>
          </label>

          <label>
            Test Catalog
            <select value={selectedTestId} onChange={(e) => setSelectedTestId(e.target.value)}>
              {tests.length === 0 ? <option value="">No tests available</option> : null}
              {tests.map((test) => (
                <option key={test._id} value={test._id}>
                  {test.title} ({test.testType})
                </option>
              ))}
            </select>
          </label>

          <div className="row" style={{ alignItems: "end" }}>
            <button className="secondary" type="button" onClick={loadCatalog} disabled={loading}>
              Refresh Catalog
            </button>
            {examTarget === "BANKING" ? (
              <button className="secondary" type="button" onClick={() => window.location.assign("/banking")}>
                Open Banking Hub
              </button>
            ) : null}
            <button className="primary" type="button" onClick={startTest} disabled={loading || !selectedTestId}>
              Start Test
            </button>
          </div>
        </div>

        {error ? <p className="error">{error}</p> : null}
      </section>

      <section className="grid cards">
        <article className="card">
          <div className="label">Attempts</div>
          <div className="kpi">{analytics?.attempts ?? 0}</div>
          <p>Recent mock tests by this student.</p>
        </article>

        <article className="card">
          <div className="label">Average Accuracy</div>
          <div className="kpi">{analytics?.avgAccuracy ?? 0}%</div>
          <p>Correct answers out of attempted questions.</p>
        </article>

        <article className="card">
          <div className="label">Average Score</div>
          <div className="kpi">{analytics?.avgScore ?? 0}</div>
          <p>Performance trend for selected exam.</p>
        </article>
      </section>

      {weakTopics.length > 0 ? (
        <section className="card">
          <div className="label">Weak Topic Detection</div>
          <div className="row">
            {weakTopics.slice(0, 6).map((topic) => (
              <span key={topic.topic} className="badge">
                {topic.topic}: {topic.incorrectRate}%
              </span>
            ))}
          </div>
        </section>
      ) : null}

      {testData ? (
        <section className="card">
          <div className="row spread">
            <div>
              <div className="label">Active Mock</div>
              <h3>{testData.title}</h3>
              <p>{testData.description || "No description provided"}</p>
              <div className="row">
                <span className="badge">{testData.testType}</span>
                <span className="badge">{testData.examTarget}</span>
                <span className="badge">{testData.difficulty}</span>
              </div>
            </div>
            <div>
              <div className="label">Time Left</div>
              <div className="kpi">{formatTime(secondsLeft)}</div>
            </div>
          </div>

          <div className="grid">
            {testData.questions.map((question, questionIndex) => (
              <article key={question._id} className="card">
                <div className="row spread">
                  <div className="label">Q{questionIndex + 1}</div>
                  <div className="row">
                    {(question.topicTags || []).map((topic) => (
                      <span key={topic} className="badge">
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
                <h3>{question.question}</h3>
                {question.options.map((option, optionIndex) => (
                  <label key={`${question._id}-${optionIndex}`} className="option">
                    <input
                      type="radio"
                      name={`question-${question._id}`}
                      checked={answers[questionIndex] === optionIndex}
                      onChange={() => updateAnswer(questionIndex, optionIndex)}
                    />
                    {option}
                  </label>
                ))}
              </article>
            ))}
          </div>

          <div className="row" style={{ marginTop: 14 }}>
            <button className="primary" type="button" onClick={submitTest} disabled={!canSubmit || loading}>
              Submit Test
            </button>
            {secondsLeft === 0 ? <span className="error">Time is over. Submit now.</span> : null}
          </div>
        </section>
      ) : null}

      <section className="card">
        <div className="label">Upcoming AI Layer Hook</div>
        <p>
          Use <strong>/api/test/catalog/questions/similar/:questionId</strong> to show similar questions and future
          adaptive recommendations.
        </p>
        <div className="row">
          {TEST_TYPES.map((item) => (
            <span key={item} className="badge">
              {item}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
