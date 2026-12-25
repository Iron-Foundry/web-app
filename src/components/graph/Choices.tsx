interface ChoicesProps<Key extends string> {
  names: [Key, string][];
  open: Key;
  onOpen: (key: Key) => void;
  label: string;
}

export function Choices<Key extends string>({ names, open, onOpen, label }: ChoicesProps<Key>): React.ReactElement {
  return <p role="group" aria-label={label} className="once-choices font-rs-bold">{names.map(([key, name]) => <button key={key} type="button" className="board-choice" aria-pressed={key === open} onClick={() => onOpen(key)}>{name}</button>)}</p>;
}
