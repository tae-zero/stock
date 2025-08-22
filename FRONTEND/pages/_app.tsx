import React from 'react';
import type { AppProps } from 'next/app';
import '../src/index.css';
import '../src/App.css';
import '../src/IndustryAnalysis.css';
import '../src/CompanyDetail.css';
import 'rc-slider/assets/index.css';

export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}
