'use client';
import * as React from 'react';
import { Grid, Paper, Typography } from '@mui/material';
import LogViewer from '../components/LogViewer';
import { useStore } from '../lib/store';
import { fetchTasks } from '../lib/api';

export default function DashboardPage() {
  const tasks = useStore((state) => state.tasks);
  const setTasks = useStore((state) => state.setTasks);

  React.useEffect(() => {
    fetchTasks().then(setTasks);
  }, [setTasks]);

  const completed = tasks.filter(t => t.status === 'completed').length;
  const failed = tasks.filter(t => t.status === 'failed').length;
  const pending = tasks.filter(t => t.status === 'pending' || t.status === 'processing').length;

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h4" gutterBottom>Dashboard</Typography>
      </Grid>

      <Grid item xs={12} md={4}>
        <Paper sx={{ p: 3, textAlign: 'center', bgcolor: 'primary.dark' }}>
          <Typography variant="h3">{pending}</Typography>
          <Typography variant="subtitle1">Active Tasks</Typography>
        </Paper>
      </Grid>
      <Grid item xs={12} md={4}>
        <Paper sx={{ p: 3, textAlign: 'center', bgcolor: 'success.dark' }}>
          <Typography variant="h3">{completed}</Typography>
          <Typography variant="subtitle1">Completed</Typography>
        </Paper>
      </Grid>
      <Grid item xs={12} md={4}>
        <Paper sx={{ p: 3, textAlign: 'center', bgcolor: 'error.dark' }}>
          <Typography variant="h3">{failed}</Typography>
          <Typography variant="subtitle1">Failed</Typography>
        </Paper>
      </Grid>

      <Grid item xs={12}>
        <Typography variant="h5" gutterBottom sx={{ mt: 2 }}>Real-time Logs</Typography>
        <LogViewer />
      </Grid>
    </Grid>
  );
}
