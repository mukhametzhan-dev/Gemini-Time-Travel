
export interface HistoricalScene {
  id: string;
  name: string;
  description: string;
  style_hint: string;
  image: string;
}

export type AppView = 'HOME' | 'CAMERA' | 'SCENE_SELECT' | 'GENERATING' | 'RESULT' | 'ANALYZER';
