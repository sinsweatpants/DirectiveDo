'use client';

import { useState, useRef, useEffect } from 'react';
import type { Task } from '@/lib/types';
import { handleAssessTask } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  Trash2,
  Sparkles,
  LoaderCircle,
  Pencil,
  Info,
  Clipboard,
} from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface TaskItemProps {
  task: Task;
  onUpdate: (id: string, updatedTask: Partial<Omit<Task, 'id'>>) => void;
  onDelete: (id: string) => void;
}

export default function TaskItem({ task, onUpdate, onDelete }: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(task.text);
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditedText(task.text);
  };

  const handleSave = async () => {
    if (editedText.trim() === '') {
      onDelete(task.id);
      return;
    }
    if (editedText.trim() === task.text.trim()) {
      setIsEditing(false);
      return;
    }

    onUpdate(task.id, { isAssessing: true });
    setIsEditing(false);

    const result = await handleAssessTask(task.originalText, editedText);

    if (result.error) {
      toast({
        variant: 'destructive',
        title: 'Assessment Failed',
        description: result.error,
      });
      onUpdate(task.id, { text: editedText, isAssessing: false });
    } else {
      onUpdate(task.id, {
        text: editedText,
        assessment: result.assessment,
        isAssessing: false,
      });
      toast({
        title: 'Task Updated',
        description: 'AI assessment complete.',
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancelEdit();
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(task.text);
    toast({
      title: 'Copied to clipboard!',
      description: 'The task text has been copied.',
    });
  };

  return (
    <TooltipProvider>
      <div className="bg-card p-4 rounded-lg border shadow-sm transition-all duration-300 hover:shadow-md fade-in-up">
        <div className="flex items-center gap-4">
          <Checkbox
            id={`task-${task.id}`}
            checked={task.isCompleted}
            onCheckedChange={() =>
              onUpdate(task.id, { isCompleted: !task.isCompleted })
            }
            aria-label={`Mark task as ${task.isCompleted ? 'incomplete' : 'complete'}`}
          />
          <div className="flex-1">
            {isEditing ? (
              <Input
                ref={inputRef}
                value={editedText}
                onChange={(e) => setEditedText(e.target.value)}
                onBlur={handleSave}
                onKeyDown={handleKeyDown}
                className="text-sm"
              />
            ) : (
              <label
                htmlFor={`task-${task.id}`}
                className={cn(
                  'text-sm transition-colors cursor-text',
                  task.isCompleted
                    ? 'text-muted-foreground line-through'
                    : 'text-card-foreground'
                )}
                onClick={handleEdit}
              >
                {task.text}
              </label>
            )}
          </div>
          <div className="flex items-center gap-1">
            {task.isAssessing ? (
              <LoaderCircle className="w-4 h-4 animate-spin text-muted-foreground" />
            ) : (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={handleEdit}
                aria-label="Edit task"
              >
                <Pencil className="w-4 h-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={handleCopy}
              aria-label="Copy task text"
            >
              <Clipboard className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive"
              onClick={() => onDelete(task.id)}
              aria-label="Delete task"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
        {task.assessment && (
          <div className="mt-3 ml-10 p-3 bg-accent/50 rounded-md text-sm text-accent-foreground border-l-4 border-accent">
            <div className="flex items-start gap-2">
              <Tooltip>
                <TooltipTrigger>
                  <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5 text-primary" />
                </TooltipTrigger>
                <TooltipContent>
                  <p>AI Assessment</p>
                </TooltipContent>
              </Tooltip>
              <p>{task.assessment}</p>
            </div>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}
