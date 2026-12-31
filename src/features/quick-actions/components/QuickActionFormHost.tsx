"use client";

import { CommitmentForm } from "@/features/commitments/forms/CommitmentForm";
import { GoalForm } from "@/features/goals/forms/GoalForm";
import { ActivityForm } from "@/features/activities/forms/ActivityForm";
import { ReflectionForm } from "@/features/reflections/forms/ReflectionForm";
import { ReadingNoteForm } from "@/features/reading/forms/ReadingNoteForm";
import { ScriptureForm } from "@/features/scripture/forms/ScriptureForm";
import { PrayerForm } from "@/features/prayer/forms/PrayerForm";
import { CheckInForm } from "@/features/reviews/forms/CheckInForm";
import { SavingsGoalForm } from "@/features/finance/forms/SavingsGoalForm";
import { ProjectForm } from "@/features/projects/forms/ProjectForm";
import { WeddingPlanForm } from "@/features/wedding/forms/WeddingPlanForm";
import { AcademicApplicationForm } from "@/features/academics/forms/AcademicApplicationForm";
import { getQuickAction } from "@/features/quick-actions/config/quick-actions";
import type {
  CreationFormProps,
  QuickActionId,
} from "@/features/quick-actions/types/quick-actions";

export interface QuickActionFormHostProps extends CreationFormProps {
  actionId: QuickActionId;
}

export function QuickActionFormHost({
  actionId,
  onSuccess,
  onCancel,
}: QuickActionFormHostProps) {
  switch (actionId) {
    case "commitment":
      return <CommitmentForm onSuccess={onSuccess} onCancel={onCancel} />;
    case "goal":
      return <GoalForm onSuccess={onSuccess} onCancel={onCancel} />;
    case "activity":
      return <ActivityForm onSuccess={onSuccess} onCancel={onCancel} />;
    case "reflection":
      return <ReflectionForm onSuccess={onSuccess} onCancel={onCancel} />;
    case "reading-note":
      return <ReadingNoteForm onSuccess={onSuccess} onCancel={onCancel} />;
    case "scripture":
      return <ScriptureForm onSuccess={onSuccess} onCancel={onCancel} />;
    case "prayer":
      return <PrayerForm onSuccess={onSuccess} onCancel={onCancel} />;
    case "personal-check-in": {
      const action = getQuickAction(actionId);
      return (
        <CheckInForm
          mode="personal"
          unavailableReason={action?.unavailableReason}
          onSuccess={onSuccess}
          onCancel={onCancel}
        />
      );
    }
    case "relationship-check-in": {
      const action = getQuickAction(actionId);
      return (
        <CheckInForm
          mode="relationship"
          unavailableReason={action?.unavailableReason}
          onSuccess={onSuccess}
          onCancel={onCancel}
        />
      );
    }
    case "savings":
      return <SavingsGoalForm onSuccess={onSuccess} onCancel={onCancel} />;
    case "project":
      return <ProjectForm onSuccess={onSuccess} onCancel={onCancel} />;
    case "wedding":
      return <WeddingPlanForm onSuccess={onSuccess} onCancel={onCancel} />;
    case "academic":
      return (
        <AcademicApplicationForm onSuccess={onSuccess} onCancel={onCancel} />
      );
  }
}
