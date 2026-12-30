import { Suspense, lazy, useEffect, useState } from 'react';
import { Route, Switch } from 'wouter';
import { loadLibrary, type Library } from '../data/library';
import { LibraryPage } from './LibraryPage';

const AssetPage = lazy(() => import('./AssetPage')), CapturePage = lazy(() => import('./CapturePage'));

export function App() {
  const [lib, setLib] = useState<Library | null>(null), [err, setErr] = useState('');
  const load = () => { setErr(''); loadLibrary().then(setLib, e => setErr(String(e.message ?? e))); }; useEffect(load, []);
  if (err) return <main className="notice"><p>The library could not be loaded ({err}).</p><button className="btn" onClick={load}>Try again</button></main>;
  if (!lib) return <div className="boot" />;
  return (
    <Suspense fallback={<div className="boot" />}>
      <Switch>
        <Route path="/"><LibraryPage lib={lib} /></Route>
        <Route path="/capture/:id">{p => <CapturePage lib={lib} id={p.id} />}</Route>
        <Route path="/:category/:id">{p => <AssetPage lib={lib} category={p.category} id={p.id} />}</Route>
        <Route><main className="notice"><p>There is nothing at this address.</p><a className="btn" href="/">Open the library</a></main></Route>
      </Switch>
    </Suspense>
  );
}
