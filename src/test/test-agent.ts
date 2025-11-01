import { agent, SYSTEM_PROMPT } from "../lib/agent";

async function run() {
   const result = await agent.invoke({
      messages: [
         { role: "system", content: SYSTEM_PROMPT },
         { role: "user", content: "Find crude oil options expiring next month" },
      ],
   });
   console.log("Agent Result:", JSON.stringify(result, null, 2));
}

run();
