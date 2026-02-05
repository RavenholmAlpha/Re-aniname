'use client';
import * as React from 'react';
import { Box, Paper, Typography } from '@mui/material';
import { useStore } from '../lib/store';

export default function LogViewer() {
  const logs = useStore((state) => state.logs);
  const bottomRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  return (
    <Paper sx={{ p: 2, height: '400px', overflow: 'auto', bgcolor: 'black', color: '#0f0', fontFamily: 'monospace' }}>
      {logs.map((log, i) => (
        <Box key={i} sx={{ mb: 0.5 }}>
          <span style={{ color: '#888', marginRight: '8px' }}>[{new Date(log.timestamp).toLocaleTimeString()}]</span>
          <span style={{
            color: log.level === 'error' ? 'red' : log.level === 'warn' ? 'yellow' : '#0f0',
            fontWeight: 'bold',
            marginRight: '8px'
          }}>
            {log.level.toUpperCase()}
          </span>
          <span>{log.message}</span>
          {/* Handle meta if present in message string or object? For now simple string */}
        </Box>
      ))}
      <div ref={bottomRef} />
    </Paper>
  );
}
