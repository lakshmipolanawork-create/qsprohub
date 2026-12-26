"use client";

export default function DashboardError() {
  return (
    <div role="alert" className="panel max-w-xl">
      <h1 className="text-xl font-bold">These records could not be loaded</h1>
      <p className="mt-2">Check your internet connection, then try again.</p>
      <button type="button" className="btn mt-4" onClick={() => window.location.reload()}>
        Try again
      </button>
    </div>
  );
}
