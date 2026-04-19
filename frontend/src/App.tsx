import { useEffect, useState } from "react";
import { fetchHello } from "./api/client";
import type { HelloResponse } from "./types/api";
import "./App.css";

function App() {
  const [data, setData] = useState<HelloResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchHello()
      .then(setData)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="app">
      <h1>FairwayIQ</h1>
      {loading && <p>Loading…</p>}
      {error && <p className="error">Error: {error}</p>}
      {data && <p className="message">{data.message}</p>}
    </div>
  );
}

export default App;
