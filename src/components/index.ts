/**
 * Our Growth — Foundational Reusable Component Library
 *
 * Canonical barrel exporting all 27 core reusable components and their prop types.
 */

// Actions & Avatars
export { AppButton, type AppButtonProps } from "@/components/ui/app-button";
export {
  IconButton,
  type IconButtonProps,
  type IconButtonSize,
} from "@/components/ui/icon-button";
export {
  Avatar,
  AvatarImage,
  AvatarFallback,
  getInitials,
  type AvatarProps,
  type AvatarSize,
  type AvatarTone,
} from "@/components/ui/avatar";
export {
  AvatarGroup,
  type AvatarGroupProps,
  type AvatarGroupItem,
} from "@/components/ui/avatar-group";

// Form Controls
export {
  InputField,
  type InputFieldProps,
} from "@/components/forms/input-field";
export {
  TextAreaField,
  type TextAreaFieldProps,
} from "@/components/forms/textarea-field";
export {
  SelectField,
  type SelectFieldProps,
  type SelectFieldOption,
  type SelectFieldOptionGroup,
} from "@/components/forms/select-field";
export {
  DatePicker,
  type DatePickerProps,
  type DatePickerChangeEvent,
} from "@/components/forms/date-picker";

// Overlays & Dialogs
export {
  Modal,
  type ModalProps,
  type ModalSize,
} from "@/components/ui/modal";
export {
  BottomSheet,
  type BottomSheetProps,
} from "@/components/ui/bottom-sheet";
export {
  ConfirmationDialog,
  type ConfirmationDialogProps,
  type ConfirmationDialogTone,
} from "@/components/feedback/confirmation-dialog";

// Feedback & System States
export {
  EmptyState,
  type EmptyStateProps,
} from "@/components/shared/empty-state";
export {
  LoadingState,
  type LoadingStateProps,
  type LoadingStateVariant,
} from "@/components/shared/loading-state";
export {
  ErrorState,
  type ErrorStateProps,
} from "@/components/shared/error-state";
export {
  OfflineState,
  type OfflineStateProps,
  type OfflineStateVariant,
} from "@/components/feedback/offline-state";

// Status, Privacy, Progress & Headers
export {
  StatusBadge,
  type StatusBadgeProps,
} from "@/components/shared/status-badge";
export {
  VisibilityControl,
  VISIBILITY_OPTIONS,
  type VisibilityControlProps,
} from "@/components/shared/visibility-control";
export {
  PersonSelector,
  type PersonSelectorProps,
  type OwnershipScopeValue,
  type ResponsibilityAssignment,
} from "@/components/shared/person-selector";
export {
  HealthChip,
  type HealthChipProps,
} from "@/components/shared/health-chip";
export {
  ProgressIndicator,
  CircularProgress,
  MilestoneProgress,
  ActivityCompletionIndicator,
  type ProgressIndicatorProps,
  type CircularProgressProps,
  type MilestoneProgressProps,
  type MilestoneStep,
  type ActivityCompletionIndicatorProps,
} from "@/components/shared/progress-indicator";
export {
  SectionHeader,
  type SectionHeaderProps,
} from "@/components/shared/section-header";
export {
  PageHeader,
  type PageHeaderProps,
} from "@/components/shared/page-header";

// Navigation & Notifications
export {
  NavigationItem,
  type NavigationItemProps,
  type NavigationItemVariant,
} from "@/components/navigation/navigation-item";
export {
  NotificationItem,
  type NotificationItemProps,
} from "@/components/shared/notification-item";

// Domain Components
export {
  CommitmentRow,
  type CommitmentRowProps,
} from "@/components/shared/commitment-row";
export {
  GoalCard,
  type GoalCardProps,
} from "@/components/shared/goal-card";
export {
  WeekStrip,
  type WeekStripProps,
} from "@/components/growth/week-strip";
export {
  ReviewSection,
  type ReviewSectionProps,
  type ReviewSectionData,
  type ReviewSectionKey,
} from "@/components/growth/review-section";
