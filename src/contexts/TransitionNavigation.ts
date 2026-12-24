import { createContext, useContext } from "react";
import { type NavigateFunction, useNavigate } from "react-router-dom";

// React Router 7.6 の子 Routes では viewTransition が転送されないため、
// 絶対パスへのアニメーション付き遷移にはルートの navigate を使う。
export const TransitionNavigation = createContext<NavigateFunction | null>(
  null,
);

export function useTransitionNavigate() {
  const navigate = useNavigate();
  return useContext(TransitionNavigation) ?? navigate;
}
