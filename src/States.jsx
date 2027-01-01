import { Component } from "react";

export const Skeletons = ({ count = 3 }) =>
  Array.from({ length: count }, (_, i) => (
    <div className="card skeleton" key={i} aria-hidden="true">
      <div className="shot" />
      <div className="info"><i /><i /><i /></div>
    </div>
  ));

export const Retry = () => (
  <button className="btn ghost retry" onClick={() => location.reload()}>Try again</button>
);

export const NotFound = () => (
  <section className="wrap sec page">
    <h1>Page not found</h1>
    <p>That page does not exist or has moved.</p>
    <a className="btn" href="#/">Go home</a>
  </section>
);

export class ErrorBoundary extends Component {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <section className="wrap sec page">
        <h1>Something went wrong</h1>
        <Retry />
      </section>
    );
  }
}
