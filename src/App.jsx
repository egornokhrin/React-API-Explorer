import { useEffect, useMemo, useRef, useState } from 'react';
import { fetchCharacters } from './api.js';

const statusLabels = {
  Alive: 'Жив',
  Dead: 'Мёртв',
  unknown: 'Неизвестно',
};

function StatusDot({ status }) {
  return <span className={`status-dot ${status.toLowerCase()}`} aria-hidden="true" />;
}

function CharacterCard({ character, onOpen }) {
  return (
    <button className="character-card" onClick={() => onOpen(character)} type="button">
      <div className="card-image-wrap">
        <img src={character.image} alt={character.name} loading="lazy" />
        <span className={`status-badge ${character.status.toLowerCase()}`}>
          <StatusDot status={character.status} />
          {statusLabels[character.status] ?? character.status}
        </span>
      </div>
      <div className="card-content">
        <p className="card-id">ПЕРСОНАЖ №{String(character.id).padStart(3, '0')}</p>
        <h2>{character.name}</h2>
        <p className="card-meta">{character.species} <span>·</span> {character.gender}</p>
        <div className="card-location">
          <span className="location-mark">⌖</span>
          <span>{character.location?.name || 'Местоположение неизвестно'}</span>
        </div>
        <span className="card-more">Подробнее <span aria-hidden="true">↗</span></span>
      </div>
    </button>
  );
}

function CharacterModal({ character, onClose }) {
  const dialog = useRef(null);

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  return (
    <dialog
      className="catalog-dialog"
      ref={dialog}
      aria-labelledby="modal-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current.close();
      }}
    >
      <section className="modal-panel">
        <button className="modal-close" onClick={() => dialog.current.close()} type="button" aria-label="Закрыть">×</button>
        <img className="modal-image" src={character.image} alt={character.name} />
        <div className="modal-copy">
          <p className="eyebrow">ДОСЬЕ ПЕРСОНАЖА · #{character.id}</p>
          <h2 id="modal-title">{character.name}</h2>
          <p className={`modal-status ${character.status.toLowerCase()}`}>
            <StatusDot status={character.status} /> {statusLabels[character.status] ?? character.status}
          </p>
          <dl className="detail-list">
            <div><dt>Вид</dt><dd>{character.species}</dd></div>
            <div><dt>Пол</dt><dd>{character.gender}</dd></div>
            <div><dt>Происхождение</dt><dd>{character.origin?.name || 'Неизвестно'}</dd></div>
            <div><dt>Последнее место</dt><dd>{character.location?.name || 'Неизвестно'}</dd></div>
            <div><dt>Появлений в эпизодах</dt><dd>{character.episode?.length ?? 0}</dd></div>
          </dl>
          <a className="api-link" href={character.url} target="_blank" rel="noreferrer">Открыть запись API ↗</a>
        </div>
      </section>
    </dialog>
  );
}

const emptyInfo = { count: 0, pages: 0, next: null, prev: null };

export default function App() {
  const [characters, setCharacters] = useState([]);
  const [info, setInfo] = useState(emptyInfo);
  const [page, setPage] = useState(1);
  const [draftName, setDraftName] = useState('');
  const [filters, setFilters] = useState({ name: '', status: '', species: '' });
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setLoading(true);
    setError('');

    async function loadCharacters() {
      try {
        const data = await fetchCharacters({ page, ...filters }, signal);
        if (signal.aborted) return;
        setCharacters(data.results);
        setInfo(data.info);
      } catch {
        if (signal.aborted) return;
        setError('Не удалось получить данные. Проверь подключение к интернету и попробуй ещё раз.');
        setCharacters([]);
        setInfo(emptyInfo);
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }

    loadCharacters();
    return () => controller.abort();
  }, [page, filters, retry]);

  const pageNumbers = useMemo(() => {
    const total = info.pages || 0;
    if (!total) return [];
    const first = Math.max(1, Math.min(page - 2, total - 4));
    return Array.from({ length: Math.min(5, total) }, (_, index) => first + index);
  }, [info.pages, page]);

  function applyFilters(event) {
    event.preventDefault();
    setPage(1);
    setFilters({ ...filters, name: draftName.trim() });
  }

  function changeFilter(key, value) {
    setPage(1);
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function resetFilters() {
    setDraftName('');
    setFilters({ name: '', status: '', species: '' });
    setPage(1);
  }

  const activeFilters = Boolean(filters.name || filters.status || filters.species);

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Portal Explorer — главная">
          <span className="brand-mark">✳</span>
          <span>PORTAL<span className="brand-light">EXPLORER</span></span>
        </a>
        <div className="topbar-note"><span className="live-dot" /> ДАННЫЕ ИЗ ОТКРЫТОГО API</div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-copy">
            <p className="eyebrow">МУЛЬТИВСЕЛЕННАЯ · БАЗА ДАННЫХ</p>
            <h1>Найди своего<br /><span>персонажа.</span></h1>
            <p className="hero-description">Исследуй миры, знакомься с героями и открывай новые измерения. Все данные загружаются напрямую из Rick and Morty API.</p>
            <div className="hero-stats">
              <div><strong>{info.count ? info.count.toLocaleString('ru-RU') : '—'}</strong><span>персонажей найдено</span></div>
              <div><strong>{info.pages || '—'}</strong><span>страниц в выборке</span></div>
            </div>
          </div>
          <div className="hero-graphic" aria-hidden="true">
            <div className="portal-ring ring-back" />
            <div className="portal-ring ring-front"><span>✦</span></div>
            <div className="portal-core" />
            <span className="star star-a">✧</span><span className="star star-b">✦</span><span className="star star-c">✧</span>
          </div>
        </section>

        <section className="catalog-section">
          <div className="section-heading">
            <div><p className="eyebrow">АРХИВ МУЛЬТИВСЕЛЕННОЙ</p><h2>Каталог персонажей</h2></div>
            <p className="results-count" role="status">{loading ? 'Загрузка данных…' : error ? '' : `${info.count.toLocaleString('ru-RU')} результатов`}</p>
          </div>

          <form className="filter-panel" onSubmit={applyFilters}>
            <label className="search-box">
              <span className="search-icon">⌕</span>
              <input value={draftName} onChange={(event) => setDraftName(event.target.value)} placeholder="Например, Rick Sanchez" aria-label="Поиск по имени" />
              <button type="submit" className="search-submit">Найти <span>→</span></button>
            </label>
            <label className="select-field">
              <span id="status-label">Статус</span>
              <select aria-labelledby="status-label" value={filters.status} onChange={(event) => changeFilter('status', event.target.value)}>
                <option value="">Любой</option><option value="alive">Жив</option><option value="dead">Мёртв</option><option value="unknown">Неизвестно</option>
              </select>
            </label>
            <label className="select-field">
              <span id="species-label">Вид</span>
              <select aria-labelledby="species-label" value={filters.species} onChange={(event) => changeFilter('species', event.target.value)}>
                <option value="">Любой</option><option value="Human">Человек</option><option value="Alien">Инопланетянин</option><option value="Humanoid">Гуманоид</option><option value="Robot">Робот</option>
              </select>
            </label>
            {activeFilters && <button className="reset-button" type="button" onClick={resetFilters}>Сбросить ×</button>}
          </form>

          {error && <div className="state-panel error-panel"><span className="state-icon">!</span><h3>Связь с порталом потеряна</h3><p role="alert">{error}</p><button className="primary-button" onClick={() => setRetry((value) => value + 1)} type="button">Повторить запрос</button></div>}
          {loading && !error && <div className="loading-grid">{Array.from({ length: 8 }, (_, index) => <div className="skeleton-card" key={index}><div /><span /><span /></div>)}</div>}
          {!loading && !error && characters.length === 0 && <div className="state-panel"><span className="state-icon">⌕</span><h3>Ничего не найдено</h3><p>Попробуй изменить запрос или сбросить фильтры.</p><button className="primary-button" onClick={resetFilters} type="button">Показать всех</button></div>}
          {!loading && !error && characters.length > 0 && <div className="character-grid">{characters.map((character) => <CharacterCard key={character.id} character={character} onOpen={setSelected} />)}</div>}

          {info.pages > 1 && !loading && !error && (
            <nav className="pagination" aria-label="Страницы каталога">
              <button type="button" disabled={!info.prev} onClick={() => setPage((value) => Math.max(1, value - 1))}>← <span>Назад</span></button>
              <div>{pageNumbers.map((number) => <button type="button" key={number} className={number === page ? 'page-number active' : 'page-number'} onClick={() => setPage(number)} aria-current={number === page ? 'page' : undefined}>{number}</button>)}</div>
              <button type="button" disabled={!info.next} onClick={() => setPage((value) => value + 1)}><span>Далее</span> →</button>
            </nav>
          )}
        </section>
      </main>

      <footer className="footer">
        <div className="brand footer-brand"><span className="brand-mark">✳</span><span>PORTAL<span className="brand-light">EXPLORER</span></span></div>
        <p>Учебный проект на React · Данные: Rick and Morty API</p>
        <a href="https://rickandmortyapi.com/documentation" target="_blank" rel="noreferrer">Документация API ↗</a>
      </footer>
      {selected && <CharacterModal character={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
