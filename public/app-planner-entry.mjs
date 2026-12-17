import {mountAppPlanner} from "./app-planner.mjs";
const root=document.getElementById("app-planner");
if(new URLSearchParams(location.search).get("view")==="expert"){root.hidden=true;document.getElementById("co2-planner-app").hidden=false;}else mountAppPlanner(root);
