import { createContext, useContext } from "react";

/**
 * Shared state between the branded opening screen and the homepage hero.
 * - `introDone`: the opening screen has started leaving; hero animations may play.
 * - `reportHeroReady`: the hero calls this once its first image has loaded (or failed).
 */
export interface IntroState {
  introDone: boolean;
  reportHeroReady: () => void;
}

export const IntroContext = createContext<IntroState>({
  introDone: true,
  reportHeroReady: () => {},
});

export const useIntro = () => useContext(IntroContext);
