/**
 * Full-page loading spinner with dark mode support
 */
const Spinner = ({ size = "lg" }) => {
  const dim = size === "sm" ? "w-6 h-6 border-2" : "w-12 h-12 border-4";
  return (
    <div
      className="flex items-center justify-center min-h-[60vh]"
      role="status"
      aria-label="Loading"
    >
      <div
        className={`${dim} border-primary-200 dark:border-primary-900 border-t-primary-600 dark:border-t-primary-400 rounded-full animate-spin`}
      />
    </div>
  );
};

export default Spinner;
