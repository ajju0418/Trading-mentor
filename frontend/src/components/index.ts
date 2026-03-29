/**
 * Component barrel exports — TradeMentor Frontend
 */

// Dashboard
export { default as DashboardLayout }  from './dashboard/DashboardLayout';
export { default as TickerCard }        from './dashboard/TickerCard';
export { default as StockCard }         from './dashboard/StockCard';
export { default as SignalBadge }       from './dashboard/SignalBadge';
export { default as PredictionCard }    from './dashboard/PredictionCard';
export { default as MarketOverview }    from './dashboard/MarketOverview';

// Charts
export { default as CandlestickChart }  from './charts/CandlestickChart';
export { default as IndicatorOverlay }  from './charts/IndicatorOverlay';
export { default as SignalMarkers }     from './charts/SignalMarkers';

// Simulator
export { default as OrderEntryPanel }  from './simulator/OrderEntryPanel';
export { default as Portfolio }        from './simulator/Portfolio';
export { default as TradeHistory }     from './simulator/TradeHistory';

// Learning
export { default as LessonCard }        from './learning/LessonCard';
export { default as IndicatorExplainer }from './learning/IndicatorExplainer';
export { default as PatternGuide }      from './learning/PatternGuide';

// UI
export { default as Badge }    from './ui/Badge';
export { default as Tooltip }  from './ui/Tooltip';
export { Skeleton, Spinner, CardSkeleton, ChartSkeleton } from './ui/Loader';
