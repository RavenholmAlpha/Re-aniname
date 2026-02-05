'use client';
import * as React from 'react';
import { Typography, Box, Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import TaskTable from '../../components/TaskTable';
import CreateTaskDialog from '../../components/CreateTaskDialog';
import { useStore } from '../../lib/store';
import { fetchTasks } from '../../lib/api';

export default function TasksPage() {
  const tasks = useStore((state) => state.tasks);
  const setTasks = useStore((state) => state.setTasks);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    fetchTasks().then(setTasks);
  }, [setTasks]);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Task History</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpen(true)}
        >
          New Task
        </Button>
      </Box>
      <TaskTable tasks={tasks} />
      <CreateTaskDialog open={open} onClose={() => setOpen(false)} />
    </Box>
  );
}
