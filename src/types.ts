import type {Copy,Language} from './data/content';
import type {PickTarget,Progress,Route} from './services/learningProgress';
export type PageProps={p:Progress;setP:(update:(p:Progress)=>Progress)=>void;go:(route:Route,pick?:PickTarget)=>void;pick:PickTarget|null;lang:Language;t:(copy:Copy)=>string};
