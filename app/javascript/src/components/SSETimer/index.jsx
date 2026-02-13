import React, { useCallback, useEffect, useRef, useState } from "react";

import axios from "axios";
import Logger from "js-logger";
import { Button } from "neetoui";

import { TIMER_DURATION, SSE_ENDPOINT, DEBUG_OFFSET } from "./constants";

const formatTime = seconds => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;

  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

const SSETimer = () => {
  const [timerSeconds, setTimerSeconds] = useState(TIMER_DURATION);
  const [isRunning, setIsRunning] = useState(false);
  const sseRef = useRef(null);
  const intervalRef = useRef(null);

  const stopTimer = useCallback(() => {
    setIsRunning(false);
    if (sseRef.current) {
      sseRef.current.close();
      sseRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startTimer = useCallback(async () => {
    stopTimer();
    setTimerSeconds(TIMER_DURATION);
    setIsRunning(true);

    await axios.post(SSE_ENDPOINT);

    intervalRef.current = setInterval(() => {
      setTimerSeconds(prev => {
        if (prev <= 1) {
          stopTimer();

          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    const sse = new EventSource(SSE_ENDPOINT, { withCredentials: true });
    sseRef.current = sse;

    sse.onmessage = e => {
      const data = JSON.parse(e.data);
      Logger.info("SSE sync:", data);
      const { remaining_seconds: remaining } = data;
      setTimerSeconds(remaining);
      if (remaining <= 0) stopTimer();
    };

    sse.onerror = () => {
      sse.close();
      sseRef.current = null;
    };
  }, [stopTimer]);

  useEffect(() => () => stopTimer(), [stopTimer]);

  return (
    <div className="flex flex-col items-center justify-center gap-6 p-10">
      <h1 className="text-3xl font-bold">SSE Timer Sync Demo</h1>
      <div className="text-7xl font-mono tabular-nums">
        {formatTime(timerSeconds)}
      </div>
      <div className="flex gap-3">
        <Button
          disabled={isRunning}
          label="Start Timer"
          style="primary"
          onClick={startTimer}
        />
        <Button
          disabled={!isRunning}
          label="Stop"
          style="secondary"
          onClick={stopTimer}
        />
      </div>
      <div className="flex gap-3">
        <Button
          disabled={!isRunning}
          label={`DEBUG +${DEBUG_OFFSET}s`}
          size="small"
          style="danger"
          onClick={() =>
            setTimerSeconds(prev => Math.min(prev + DEBUG_OFFSET, 99))
          }
        />
        <Button
          disabled={!isRunning}
          label={`DEBUG -${DEBUG_OFFSET}s`}
          size="small"
          style="danger"
          onClick={() =>
            setTimerSeconds(prev => Math.max(prev - DEBUG_OFFSET, 0))
          }
        />
        <Button
          disabled={!isRunning}
          label="DEBUG Random"
          size="small"
          style="danger"
          onClick={() =>
            setTimerSeconds(Math.floor(Math.random() * (TIMER_DURATION + 1)))
          }
        />
      </div>
      <p className="text-sm text-gray-500">
        Backend syncs every 10s via SSE. Use DEBUG buttons to desync the
        frontend timer.
      </p>
    </div>
  );
};

export default SSETimer;
