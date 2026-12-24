export function Empty({ mark, title, body, action }: { mark: string; title: string; body: string; action?: { label: string; run: () => void } }) {
  return <div className="lib__empty"><span aria-hidden="true">{mark}</span><b>{title}</b><p>{body}</p>{action ? <button type="button" className="st-second" onClick={action.run}>{action.label}</button> : null}</div>;
}
