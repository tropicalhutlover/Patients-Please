// DailyRules page: presents daily hospital guidelines at the start of each shift.
import { DailyRulesView } from "../components/DailyRulesView.jsx";
import { getDayInfo, getDayRules } from "../services/dailyRulesService.js";

export function DailyRules({ initialDay = 1, onProceed }) {
  const info = getDayInfo(initialDay);

  return (
    <DailyRulesView
      day={info.day}
      departments={info.availableDepartments}
      rules={getDayRules(initialDay)}
      onProceed={onProceed}
    />
  );
}
