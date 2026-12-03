// Кастомный хук «Слепого пикера»: выносит логику вращения колеса
// из компонента страницы в переиспользуемую функцию.
// Внутри используются хуки useState (угол поворота, флаг вращения,
// выпавший результат) и useEffect (сброс таймера при уходе со страницы).

import { useEffect, useRef, useState } from "react";
import type { GameVersion } from "~/types";

// длительность вращения колеса и звука результата, мс
const SPIN_MS = 3000;
const RESULT_SOUND_MS = 1000;
const WHEEL_SOUND_SRC = "/sounds/wheel-spin.mp3";
const RESULT_SOUND_SRC = "/sounds/wheel-result.mp3";

export function usePicker(games: GameVersion[]) {
  const [rotation, setRotation] = useState(0); // текущий угол колеса
  const [spinning, setSpinning] = useState(false); // крутится ли сейчас
  const [resultIdx, setResultIdx] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resultTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const resultAudioRef = useRef<HTMLAudioElement | null>(null);

  const stopAudio = (audio: HTMLAudioElement | null) => {
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
  };

  // предзагрузка звуков на клиенте и очистка таймеров/аудио при уходе со страницы
  useEffect(() => {
    const spinAudio = new Audio(WHEEL_SOUND_SRC);
    spinAudio.preload = "auto";
    audioRef.current = spinAudio;

    const resAudio = new Audio(RESULT_SOUND_SRC);
    resAudio.preload = "auto";
    resultAudioRef.current = resAudio;

    return () => {
      if (timer.current) clearTimeout(timer.current);
      if (resultTimer.current) clearTimeout(resultTimer.current);
      stopAudio(spinAudio);
      stopAudio(resAudio);
      audioRef.current = null;
      resultAudioRef.current = null;
    };
  }, []);

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    setResultIdx(null);

    if (resultTimer.current) {
      clearTimeout(resultTimer.current);
      resultTimer.current = null;
    }
    stopAudio(resultAudioRef.current);

    // запускаем звук вращения с начала
    if (typeof Audio !== "undefined") {
      if (!audioRef.current) {
        audioRef.current = new Audio(WHEEL_SOUND_SRC);
      }
      if (!resultAudioRef.current) {
        resultAudioRef.current = new Audio(RESULT_SOUND_SRC);
      }
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {
        // игнорируем ошибку автовоспроизведения, если браузер его заблокировал
      });
    }

    // 4–6 полных оборотов плюс случайный довесок
    const extra =
      360 * (4 + Math.floor(Math.random() * 2)) + Math.floor(Math.random() * 360);
    const target = rotation + extra;
    setRotation(target);
    // когда колесо остановится — останавливаем звук вращения, показываем результат и играем звук результата (1 сек)
    timer.current = setTimeout(() => {
      stopAudio(audioRef.current);
      const sector = Math.floor(((360 - (target % 360)) % 360) / 60);
      setResultIdx(sector % games.length);
      setSpinning(false);

      const resAudio = resultAudioRef.current;
      if (resAudio) {
        resAudio.currentTime = 0;
        resAudio.play().catch(() => {});
        resultTimer.current = setTimeout(() => {
          stopAudio(resAudio);
        }, RESULT_SOUND_MS);
      }
    }, SPIN_MS);
  };

  // выпавшая версия (или null, если ещё не крутили)
  const result = resultIdx !== null ? games[resultIdx] : null;

  return { rotation, spinning, result, resultIdx, spin };
}
