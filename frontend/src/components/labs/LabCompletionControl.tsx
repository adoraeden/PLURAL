interface LabCompletionControlProps {
  isCompleted: boolean;
  onToggle: () => void;
  activityName: string;
}

export function LabCompletionControl({
  isCompleted,
  onToggle,
  activityName,
}: LabCompletionControlProps) {
  return (
    <div className={`rounded-xl border-2 p-4 flex flex-col gap-2 ${isCompleted
      ? 'border-success bg-success-container/40'
      : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low'
    }`}>
      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={isCompleted}
          onChange={onToggle}
          className="mt-1 h-5 w-5 accent-emerald-600 cursor-pointer"
          aria-label={`Mark ${activityName} as completed`}
        />
        <span className="flex flex-col gap-0.5">
          <span className="text-label-lg font-semibold">
            {isCompleted ? 'Lab completed' : 'I have completed this lab'}
          </span>
          <span className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Tick this box after exploring the activity. Your completion is then saved to My Learning and Progress.
          </span>
        </span>
      </label>
      {isCompleted && (
        <p role="status" className="text-label-md text-success font-semibold pl-8">
          ✓ {activityName} marked complete. You can untick this box if you need to undo it.
        </p>
      )}
    </div>
  );
}
