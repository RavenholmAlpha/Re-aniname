'use client';
import * as React from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
  FormControlLabel,
  Checkbox,
  Alert
} from '@mui/material';
import axios from 'axios';
import { api } from '../lib/api';

export default function CreateTaskDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [path, setPath] = React.useState('');
  const [isAnime, setIsAnime] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  const handleSubmit = async () => {
    if (!path) return;
    setLoading(true);
    setError('');

    try {
      await api.post('/tasks', { path, isAnime });
      onClose();
      setPath('');
      setIsAnime(false);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Create New Task</DialogTitle>
      <DialogContent>
        <DialogContentText sx={{ mb: 2 }}>
          Enter the absolute path to the file or directory you want to process.
        </DialogContentText>
        <TextField
          autoFocus
          margin="dense"
          label="Absolute Path"
          fullWidth
          variant="outlined"
          value={path}
          onChange={(e) => setPath(e.target.value)}
          sx={{ mb: 2 }}
        />
        <FormControlLabel
          control={<Checkbox checked={isAnime} onChange={(e) => setIsAnime(e.target.checked)} />}
          label="Is Anime? (Force Anime Logic)"
        />
        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading || !path}>
          {loading ? 'Creating...' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
