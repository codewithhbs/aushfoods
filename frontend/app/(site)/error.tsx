'use client';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="wrap py-24">
      <h1 className="h1">This page could not load</h1>
      <p className="lead mt-4">Please try again in a moment, or email exports@aushfoods.com.</p>
      <button type="button" onClick={reset} className="btn btn-solid mt-8">Try again</button>
    </div>
  );
}
