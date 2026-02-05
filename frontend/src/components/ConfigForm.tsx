'use client';
import * as React from 'react';
import { Box, TextField, Button, Paper, Typography, Snackbar, Alert, FormControlLabel, Checkbox } from '@mui/material';
import { fetchConfig, updateConfig } from '../lib/api';

export default function ConfigForm() {
  const [config, setConfig] = React.useState<any>({});
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [msg, setMsg] = React.useState('');

  React.useEffect(() => {
    fetchConfig().then(data => {
      setConfig(data);
      setLoading(false);
    });
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setConfig({ ...config, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateConfig(config);
      setMsg('Configuration saved successfully');
    } catch (err) {
      setMsg('Failed to save configuration');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>System Configuration</Typography>
      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <TextField
          label="Port"
          name="PORT"
          value={config.PORT || ''}
          onChange={handleChange}
          disabled
        />
        <TextField
          label="TMDB API Key"
          name="TMDB_API_KEY"
          value={config.TMDB_API_KEY || ''}
          onChange={handleChange}
          helperText="Sensitive keys are masked"
        />
        <TextField
          label="OpenAI API Key"
          name="OPENAI_API_KEY"
          value={config.OPENAI_API_KEY || ''}
          onChange={handleChange}
        />
        <TextField
            select
            label="File Operation Mode"
            name="FILE_OP_MODE"
            value={config.FILE_OP_MODE || 'link'}
            onChange={handleChange}
            SelectProps={{
                native: true,
            }}
        >
            <option value="link">Hard Link (Default)</option>
            <option value="copy">Copy</option>
            <option value="move">Move</option>
        </TextField>
        <FormControlLabel
            control={
                <Checkbox
                    checked={String(config.AI_ENABLED) === 'true'}
                    onChange={(e) => setConfig({ ...config, AI_ENABLED: String(e.target.checked) })}
                />
            }
            label="Enable AI Analysis (Fallback)"
        />
        <Button variant="contained" type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save Config'}
        </Button>
      </Box>
      <Snackbar open={!!msg} autoHideDuration={6000} onClose={() => setMsg('')}>
        <Alert severity={msg.includes('Failed') ? 'error' : 'success'}>
          {msg}
        </Alert>
      </Snackbar>
    </Paper>
  );
}
