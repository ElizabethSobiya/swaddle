import { Mic, MicOff, Square } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { cn } from '@/lib/utils';

/**
 * A dictation button for any text field. Appends finished phrases to the
 * current value, so a parent can type a little and speak the rest.
 */
export function VoiceInput({
  value,
  onChange,
  label = 'Speak instead of typing',
  className,
}: {
  value: string;
  onChange: (next: string) => void;
  label?: string;
  className?: string;
}) {
  const { supported, listening, partial, error, toggle } = useSpeechRecognition(
    {
      onPhrase: (phrase) => {
        const separator = value.trim().length === 0 ? '' : ' ';
        onChange(`${value.trim()}${separator}${phrase}`);
      },
    },
  );

  if (!supported) {
    return (
      <p
        className={cn(
          'flex items-center gap-2 text-xs text-muted-foreground',
          className,
        )}
      >
        <MicOff aria-hidden="true" className="h-4 w-4 shrink-0" />
        Voice typing needs Chrome, Edge, or Safari. You can still type here.
      </p>
    );
  }

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex flex-wrap items-center gap-3">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant={listening ? 'destructive' : 'secondary'}
              onClick={toggle}
              aria-pressed={listening}
              className="relative gap-2"
            >
              {listening ? (
                <>
                  {/* The ring makes it obvious the mic is open from across a room. */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 animate-pulse-ring rounded-md bg-destructive/40"
                  />
                  <Square aria-hidden="true" className="h-4 w-4" />
                  Stop recording
                </>
              ) : (
                <>
                  <Mic aria-hidden="true" className="h-4 w-4" />
                  {label}
                </>
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            Hold the phone near you and describe things in your own words.
          </TooltipContent>
        </Tooltip>
        {listening && (
          <p aria-live="polite" className="text-sm text-muted-foreground">
            {partial ? partial : 'Listening. Go ahead.'}
          </p>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
