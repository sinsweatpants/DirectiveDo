'use client';

import { Fragment, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { handleGenerateTasks } from '@/app/actions';
import TaskItem from '@/components/task-item';
import { Wand2, LoaderCircle, Clipboard } from 'lucide-react';
import Logo from '@/components/logo';

interface Subtask {
  id: string;
  text: string;
  originalText: string;
  isCompleted: boolean;
  assessment?: string;
  isAssessing?: boolean;
}

interface Phase {
  phaseTitle: string;
  subtasks: Subtask[];
}

// A simple client-side only UUID generator
const generateUUID = () => {
  // This function should only be called on the client side
  if (typeof window !== 'undefined' && window.crypto) {
    return window.crypto.randomUUID();
  }
  // This should not be reached in a client-side context
  return '';
};

export default function DirectiveDoPage() {
  const [planTitle, setPlanTitle] = useState('');
  const [phases, setPhases] = useState<Phase[]>([]);
  const [directive, setDirective] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setPhases([]);
    setPlanTitle('');

    const result = await handleGenerateTasks(directive);

    if (result.error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.error,
      });
    } else if (result.plan) {
      setPlanTitle(result.plan.planTitle);
      const newPhases = result.plan.phases.map(phase => ({
        ...phase,
        subtasks: phase.subtasks.map(subtask => ({
          ...subtask,
          originalText: subtask.text,
          isCompleted: subtask.completed,
          id: `${phase.phaseTitle}-${subtask.id}-${generateUUID()}`, // Create a more unique ID
        })),
      }));
      setPhases(newPhases);
      toast({
        title: 'Success!',
        description: 'Your new tasks are ready.',
      });
    }
    setIsLoading(false);
  };

  const updateTask = (id: string, updatedTask: Partial<Subtask>) => {
    setPhases(prevPhases =>
      prevPhases.map(phase => ({
        ...phase,
        subtasks: phase.subtasks.map(subtask =>
          subtask.id === id ? { ...subtask, ...updatedTask } : subtask
        ),
      }))
    );
  };

  const deleteTask = (id: string) => {
    setPhases(prevPhases =>
      prevPhases.map(phase => ({
        ...phase,
        subtasks: phase.subtasks.filter(subtask => subtask.id !== id),
      }))
    );
  };

  const handleCopyAllTasks = () => {
    if (phases.length === 0) return;
    let allTasksText = `${planTitle}\n\n`;
    phases.forEach(phase => {
      if (phase.subtasks.length > 0) {
        allTasksText += `## ${phase.phaseTitle}\n`;
        allTasksText +=
          phase.subtasks
            .map(task => `- [${task.isCompleted ? 'x' : ' '}] ${task.text}`)
            .join('\n') + '\n\n';
      }
    });

    navigator.clipboard.writeText(allTasksText);
    toast({
      title: 'Copied all tasks!',
      description: 'The entire task list has been copied to your clipboard.',
    });
  };

  if (!isClient) {
    return null; // Or a loading spinner
  }

  return (
    <div className="flex flex-col min-h-screen bg-background font-body">
      <main className="flex-1">
        <div className="container mx-auto max-w-3xl py-8 px-4 sm:py-12">
          <header className="flex flex-col items-center text-center mb-8">
            <Logo className="w-16 h-16 mb-4" />
            <h1 className="text-4xl sm:text-5xl font-bold font-headline text-primary tracking-tighter">
              DirectiveDo
            </h1>
            <p className="mt-2 text-lg text-muted-foreground">
              Turn your ideas into actionable tasks with the power of AI.
            </p>
          </header>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <Wand2 className="w-6 h-6" />
                <span>New Directive</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleFormSubmit} className="space-y-4">
                <Textarea
                  placeholder="e.g., 'Plan a surprise birthday party for my best friend. It should be a weekend trip to the mountains with 5 friends. We need to book a cabin, plan meals, and organize a fun activity like hiking.'"
                  value={directive}
                  onChange={(e) => setDirective(e.target.value)}
                  className="min-h-[120px] text-sm"
                  disabled={isLoading}
                />
                <Button
                  type="submit"
                  className="w-full sm:w-auto"
                  disabled={isLoading || directive.length < 10}
                >
                  {isLoading ? (
                    <>
                      <LoaderCircle className="animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Wand2 />
                      Generate Tasks
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          <section className="mt-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold font-headline">
                {planTitle || 'Your Tasks'}
              </h2>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyAllTasks}
                disabled={phases.length === 0}
              >
                <Clipboard className="mr-2 h-4 w-4" />
                Copy All
              </Button>
            </div>
            {isLoading ? (
              <div className="flex justify-center items-center p-8">
                <LoaderCircle className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : phases.length > 0 ? (
              <div className="space-y-3">
                {phases.map(
                  (phase, phaseIndex) =>
                    phase.subtasks.length > 0 && (
                      <Fragment key={phaseIndex}>
                        <h3 className="text-lg font-semibold mt-6 mb-2 font-headline">
                          {phase.phaseTitle}
                        </h3>
                        {phase.subtasks.map(task => (
                          <TaskItem
                            key={task.id}
                            task={task}
                            onUpdate={updateTask}
                            onDelete={deleteTask}
                          />
                        ))}
                      </Fragment>
                    )
                )}
              </div>
            ) : (
              <div className="text-center py-10 px-4 border-2 border-dashed rounded-lg">
                <p className="text-muted-foreground">
                  Your generated tasks will appear here.
                </p>
              </div>
            )}
          </section>
        </div>
      </main>
      <footer className="py-6 text-center text-sm text-muted-foreground">
        <p>Built with Next.js and Firebase Genkit</p>
      </footer>
    </div>
  );
}
