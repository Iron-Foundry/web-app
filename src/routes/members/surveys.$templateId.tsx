import { createRoute } from "@tanstack/react-router";
import { Templates } from "@/components/members/surveys/Templates";
import { membersLayoutRoute } from "./_layout";

export const surveyDetailRoute = createRoute({
  getParentRoute: () => membersLayoutRoute,
  path: "/surveys/$templateId",
  component: SurveyDetailPage,
});

function SurveyDetailPage(): React.ReactElement {
  const { templateId } = surveyDetailRoute.useParams();
  return <Templates category="survey" templateId={templateId} />;
}
