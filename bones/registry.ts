import { registerBones } from "boneyard-js/react";
import bodyWeightHistory from "./body-weight-history.bones.json";
import dashboardSummary from "./dashboard-summary.bones.json";
import exerciseLibrary from "./exercise-library.bones.json";
import progressOverview from "./progress-overview.bones.json";

registerBones({
  "dashboard-summary": dashboardSummary,
  "exercise-library": exerciseLibrary,
  "body-weight-history": bodyWeightHistory,
  "progress-overview": progressOverview,
});
