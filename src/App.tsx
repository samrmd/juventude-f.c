import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Players from './pages/Players';
import Lineup from './pages/Lineup';
import Championship from './pages/Championship';
import Install from './pages/Install';
import { FirebaseProvider } from './components/FirebaseProvider';
import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <HashRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/players" element={<Players />} />
              <Route path="/lineup" element={<Lineup />} />
              <Route path="/championship" element={<Championship />} />
              <Route path="/install" element={<Install />} />
            </Routes>
          </Layout>
        </HashRouter>
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
