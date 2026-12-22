# Props list with an assistant

Open `#example-props-list-assistant`. A theatre runs The Salt Clock tonight, and the props list has to
follow the latest rehearsal report. An assistant has read it and proposes four changes. Its answers
follow a script. No AI service is connected and nothing is sent.

1. Accept or reject each change. The list beside the conversation changes at once and names the report
   it follows. **Undo** and **History** take changes back, and the pencil edits an entry by hand.
2. One statement misreads its source. Open the numbers before you accept everything, then tell the
   assistant or choose the correction under **What it can do**.
3. Choose **Try again** at the failed step to get the missing reply.
4. Order a spare glass. Answer the question, edit the order, then send it or decline with a reason. A
   sent order is filed under **Papers**.
5. Stop an answer and continue it. Edit an earlier message to take another course and switch back.

On a phone **List**, **Papers** and **Assistant** share one screen and keep their position. The list and
the conversation stay in this browser until you choose **Start over**. A message outside the script gets
a plain reply that says so.

## Copy it

Copy [PropsListAssistant](props-list-assistant.tsx), [use-salt-desk](use-salt-desk.ts) and the `salt-*`
files into your themed React app. [salt-play](salt-play.ts) holds the list and the papers,
[salt-script](salt-script.ts) the scripted answers.

For a real assistant replace the timer in `use-salt-desk` with events from your service and keep the
turns in [salt-state](salt-state.ts): each has one parent, so edited messages become branches. Carry out
an action on the server only after the approval and with the values that were shown. The play, people and
companies are fictional.
