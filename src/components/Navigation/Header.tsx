interface HeaderProps {
  onRegisterClick: () => void;
}

export function Header({ onRegisterClick }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="brand-mark">
        <p className="brand-title">Marina Tower</p>
        <p className="brand-subtitle">Illustrative concept</p>
      </div>
      <button type="button" className="header-cta" onClick={onRegisterClick}>
        Register interest
      </button>
    </header>
  );
}
