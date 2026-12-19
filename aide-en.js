/* Mode d'emploi, traduction anglaise (même ordre que AIDE dans aide.js ; null = section déjà traduite par t()) */
window.AIDE_T=window.AIDE_T||{};
window.AIDE_T.en=[
["Home","Your overview. Cards only appear when they have something to say.",[
["Padlock (top right)","Locks the app right away; you will have to type your password again. If the password is turned off, it opens Security to offer you one."],
["Gauge “Annual ceiling · services”","Revenue collected this year against your ceiling, with what is left and your alert threshold (the mark). It turns orange at the alert and red above the ceiling. A second “trade” gauge appears if you have a trading activity."],
["+ Collection","Shortcut to record a payment received."],
["“Next deadline” card","Period to declare, deadline (moved to the next working day if it falls on a weekend or a fixed public holiday), days left, alert date and a reminder: declare even at 0 DH or you get a penalty."],
["Revenue collected, Estimated tax","In the “Next deadline” card: amounts for the period to declare."],
["Rule and payment notes","How up to date the legal rules are, update proposal, checks before declaring, reminder of the payment due (deadline, then delay and penalty). Several overdue declarations are grouped on one line that opens Declarations."],
["“Result” card","Appears if you have expenses: collected, spent and real result for the year."],
["“Quotes to follow” card + See quotes","Quotes waiting or to chase; the button opens the quotes list."],
["“To invoice” card + Prepare the invoice","Recurring invoices that are due; the button opens the pre-filled invoice, nothing is issued without your click."],
["“Invoices to collect” card","Number of unpaid invoices and total amount left."],
["Backup notes (Back up now)","Reminds you to export a backup when the last one is old or missing (from 2 days if the app has no password). The button creates the file and opens your phone's share menu (email, Drive, WhatsApp) in one tap."],
["Card \"Revenue, last 12 months\"","A chart by month, with the 12-month total and the best month. It appears from the first payment; cancelled payments are not counted."],
["Card \"Overdue invoices to chase\"","The 3 most overdue invoices. \"Chase\" opens the invoice with the reminder message ready (WhatsApp, email or copy)."],
["“To do” card + Done","Tasks created by the app (for example update an activity on the portal); “Done” ticks it."],
["“First steps” card","A list of 8 steps (vault, recovery key, backup, activity, client, invoice, collection, expense). It disappears when all are done. “Open the getting-started guide” opens the guide."]]],
["Clients","The list of your clients, used in collections, invoices and quotes.",[
["+ Client","Creates a client."],["Search a client","Filters the list by name."],
["Filters All / To watch / Inactive / Archived","“To watch”: clients close to the annual threshold; “Inactive”: no collection this year; “Archived”: clients removed from use."],
["A client row","Opens the client file with a threshold gauge."],
["Note at the bottom","Only services count towards the per-client threshold; above it, the excess is subject to withholding tax (values in Legal rules)."]]],
["New client / edit a client","Client form.",[
["Client name","Required."],["ICE (15 digits, optional)","Common company identifier; useful if your client is a company, it appears on the invoice."],
["Phone, E-mail, Address, Note","Optional. Phone and e-mail are used for reminder messages."],["Save","Validates the file."]]],
["Client file","Everything about one client.",[
["Collected in (year)","Gauge: what this client paid you this year against the per-client threshold, with “to watch” and “exceeded” alerts."],["Invoiced in (year)","Total invoiced excluding cancelled invoices; alert if above the threshold."],
["Contact details","ICE, phone, e-mail, address and note, if filled in."],["+ Collection","Opens a collection already linked to this client."],["Edit","Reopens the form."],
["Archive / Restore","Removes the client from current lists (or brings it back). If there are unpaid invoices, a confirmation is asked; they remain to be collected."]]],
["Invoices","List of your invoices with their status: X left (to collect), Late, Paid, Cancelled.",[
["+ Invoice","Creates an invoice. “My company” must be filled in first, with at least one activity: otherwise the screen offers to do it."],
["Search","Filters invoices by number or client."],["My quotes (n)","Opens the quotes list."],["My credit notes (n)","Opens the credit notes list."],["An invoice row","Opens the file."]]],
["New invoice","You prepare the invoice, check it in the preview, then issue it.",[
["Invoice date","Issue date."],["Client","Pick a saved client or “Walk-in client (no file)” with an optional free name."],["Activity","Sets the category (services or trade) and therefore the rate."],
["Payment due","On receipt or within a number of days; it appears on the invoice and triggers “Late”."],["Payment method","Transfer, cash, etc. (IBAN / RIB if filled in My company)."],
["Saved service (optional)","Fills in the description and price from your saved services; editable."],["Description, Quantity, Unit price (DH)","One line; the total is computed automatically."],
["+ Add a line / Remove this line","Adds or deletes a line."],["Preview before issuing","Shows the invoice as it will be issued."]]],
["Preview before issuing","Read your invoice (or quote, or credit note) before issuing it. Nothing is created before issuing.",[
["Edit","Goes back to the form to correct."],["Issue the invoice (or quote, credit note)","Creates the document with its chronological number. Once issued, an invoice can no longer be edited: you can only cancel it (the number stays used)."]]],
["Invoice file","What you can do with an issued invoice.",[
["Already collected / Left to collect","Tracking of payments linked to the invoice, with credit notes deducted."],
["Collect a payment","Records a collection linked to the invoice (full or partial). The collection, not the invoice, counts in revenue and in the declaration."],
["Remind the client","Prepares an editable reminder message; buttons Send by WhatsApp, Send by e-mail, Copy the message. Nothing is sent without your click."],
["Create a credit note","Corrects the invoice by reducing what is left to pay (see Credit notes)."],["Duplicate this invoice","Copies it as a draft to check; the original invoice is not changed."],
["Repeat this invoice: Every month / Every quarter","Schedules a recurring invoice reminder (managed in More, Recurring invoices)."],
["Print / save as PDF, Download PDF, Share PDF","Documents are always in French. The direct PDF may replace non-Latin characters with “?”; “Print” gives the full rendering."],
["Cancel the invoice","After confirmation, it stays visible, marked cancelled, and its number is not reused."]]],
["Quotes","A quote is a price offer: it is not an invoice and enters no revenue or declaration.",[
["+ Quote","Creates a quote (same form as the invoice, with Offer validity and Quote terms)."],["Search","Filters quotes."],
["Statuses","Pending, Accepted, Declined, Expired, Invoiced; “To chase” flags a quote to follow up."],["A quote row","Opens its file."]]],
["Quote file","Tracking of a quote.",[
["Mark as accepted / declined / Put back on hold","Tracks the client's decision; feeds the acceptance rate in My year."],
["Turn into an invoice","Prepares the invoice from the quote; check the lines, choose the due date, then issue it."],["Open the invoice","Appears when the quote is already invoiced."],
["Remind the client","Editable reminder message (with the date of the last reminder)."],["Duplicate this quote","Copy to check."],["Print / PDF / Share","Same as for an invoice."]]],
["Credit notes","A credit note corrects an invoice already issued: it reduces what is left to pay. It changes neither your collections nor your declarations.",[
["A credit note row","Opens its file."],["Creation","A credit note is created from the file of an issued invoice (Create a credit note button)."]]],
["New credit note","Created from an invoice file; the header line shows what can still be credited.",[
["Reason for the credit note","Required."],["Lines and amounts","The total cannot exceed what is left on the invoice; the date cannot be earlier than the invoice date."],
["Issue the credit note","Once issued, a credit note can no longer be edited."],
["If the client had already paid","The file shows the surplus collected. If you refund your client, keep proof of the transfer: your declarations are not changed by the credit note."]]],
["Credit note file","Reading a credit note.",[["Open the original invoice","Goes back to the corrected invoice."],["Cancel this credit note","After confirmation, it stays visible, crossed out “CANCELLED”, and the invoice's amount left to pay is restored."],["PDF / Print / Share","Same as for an invoice."]]],
["Deadlines","The deadlines of your declarations for the year. The sentence under the title says how many days before the deadline the alert triggers.",[
["List of periods","Each quarter (Q1 to Q4) or month with its deadline, moved to the next working day if it falls on a weekend or fixed public holiday. Variable religious holidays are not known to the app: check the official calendar."],
["Declaration tracking","Opens the Declarations screen to mark each period declared then paid."],
["Deadline reminder","Optional. A notification warns you during the week before, the day before and on the day itself, with no amount and no client name. The phone chooses the time and may skip a reminder: “Add to my calendar” is safer."]]],
["More","Menu for everything else, in groups.",[
["Management","Collections, Expenses, Declarations, Exports, My year."],["My activity","My company, Activities, Saved services, Recurring invoices, User guide (opens this help)."],
["Tools and rules","Tax + contribution simulator, Legal rules (settings and sources together)."],["Settings","Display, Security, Backup, Lock now."],
["About","Version, KVES signature, Check the app, and a discreet link Translation review (checking tool)."],["Update to version…","Appears when a new version is ready; it is installed only after its signature is checked."],
["Share / Legal","Link and QR code of the app (no data at all); disclaimer, privacy, terms."],["Sample data (at the very bottom)","Loads or clears fictional data to try the app."]]],
["Collections","The basis of everything: tax and declarations are computed on revenue actually collected.",[
["Filters year / Whole year, Q1 to Q4","Choose the period shown."],["+ Collection","New payment received."],["Collection date","Date you were paid: it determines the declaration period."],
["Client (optional)","“No client” if empty."],["Activity","Services or trade: different rates and ceilings. The “Add an activity” button appears if none exists."],["Amount collected (DH)","What you received."],["Payment method and Note","Cash, transfer, etc.; free note."],
["Save the collection","Validates."],["Cancel / Restore (in the list)","Cancel after confirmation: the collection stays visible, crossed out, and is no longer counted in revenue or tax. Restore brings it back."]]],
["Expenses","Tax is computed on revenue collected: expenses do not reduce it. They help you know your real result.",[
["+ Expense","New expense."],["Date, Amount spent (DH), Category","Required."],["Supplier, Linked activity, Payment method, Note","Optional."],["Save the expense","Validates."],
["Cancel / Restore (in the list)","As for collections: a cancelled expense stays visible and is no longer counted."],["Expense categories","Manage your list: field New category + “Add the category”, and “Remove”."]]],
["Declarations","Tracking of each period to declare then pay on rn.ae.gov.ma. The app declares nothing and pays nothing for you: it guides and reminds you.",[
["Status of a period","To declare, Late, Declared · payment due, Paid."],["Period card","Deadline, calculated tax, declaration and payment dates, any delay with penalties computed from the CGI (art. 184 and 208-I)."],
["Mark declared","Opens “Declaration Q…”: checks before declaring, then Declaration date (today by default, after the end of the period) and optional Reference. If tax is 0 DH, the period goes straight to “Paid”."],
["Mark paid","Opens “Payment Q…”: Payment date, Amount paid (DH, pre-filled with the calculated tax; a difference is flagged) and optional Reference or receipt number."],
["Summary (PDF)","Printable page of the period, indicative, to check on the portal."],["Undo last status","After confirmation, goes back to the previous status."],
["Penalties and AMO","AMO is not included in the penalties shown, for lack of an implementing text."]]],
["Annual summary","Printable view of the year.",[["Print / save as PDF","For your accountant or your records."]]],
["Exports","CSV files open in Excel. They are not encrypted: keep them safe.",[
["Year and Q1 to Q4 (top buttons)","Choose the exported period, or the whole year."],["Summary for the accountant (CSV)","One line per declaration period: revenue, tax, declaration and payment."],
["Print the annual summary","Opens the printable view of the year (can be saved as PDF)."],["Deadlines in my calendar (.ics)","File to import into your calendar."],["Detailed exports (CSV and JSON): collapsed section","Tap the title to expand."],
["Collections / Invoices / Expenses / Export quotes / Export credit notes (CSV)","One list per type, for the chosen period."],["Export as JSON","Technical copy of your data, not encrypted; a confirmation is asked. For a real backup, use Backup."]]],
["My year","Statistics for the chosen year, based on non-cancelled collections, by collection date, like your declarations.",[
["Year","Changes the year shown."],["Revenue collected","Total for the year and summary sentence (best month, best client)."],["By month, Best clients, By activity","Breakdown of your revenue."],
["Quotes of the year","Quotes issued, amount offered, accepted or invoiced, pending, acceptance rate. Quotes are not revenue."]]],
["My company","This information appears on every invoice. An issued invoice keeps the information of its day: changing it here does not change old invoices.",[
["Name or company name, address, identifiers","Your legal identity (ICE, IF, TP, etc.)."],["IBAN / RIB","For transfers."],["VAT mention","Legal text shown on invoices."],
["Payment terms and late penalties","Default text of invoices."],["Default quote terms","Default text of quotes."],
["Logo: Choose a logo / Use the KVES Services & Tech logo / Remove the logo","PNG, JPEG or WebP, 5 MB maximum; reduced and saved encrypted. Invoices already issued keep their logo."],["Invoice colour","Accent colour of documents."],["Save","Validates."]]],
["Activities","Your declared activities. They determine the rate and ceiling (services or trade).",[
["+ Activity, Activity name, Category","Creates an activity (the name is required and unique)."],["Archive / Restore","Archiving is refused if unpaid invoices remain on the activity; otherwise a task reminds you to remove it on the portal."],
["Archived","List of removed activities, kept for history."],["Portal note","Activities declared on rn.ae.gov.ma must be updated there: the app creates a task at each change."]]],
["Saved services","Your usual services, to pick on an invoice; they fill in the description and price.",[
["Description, Unit price (DH), Activity","A service can be linked to an activity or to “All activities”."],["Delete","After confirmation; invoices already issued do not change. Limit of 200 services."]]],
["Recurring invoices","The app reminds you to prepare the invoice at each due date. Nothing is issued without your click.",[["List","Each recurrence with its next due date; a recurrence can be paused."],["Delete","Stops a recurrence, after confirmation."],["Reminder on Home","“To invoice” card: Prepare the invoice opens the pre-filled invoice to check."]]],
null,
["Tax + contribution simulator","Estimates what a quarter (or month) costs and the minimum price to invoice. Simulation only: nothing is saved.",[
["Category","Services or trade."],["Revenue collected in the quarter (DH)","Amount to simulate."],["Final tax, Complementary duty, Total to pay, Left for you","Estimated result; how the complementary duty is withheld is to be confirmed with the administration."],
["Net amount wanted per quarter (DH)","Computes the minimum to collect and the minimum price to invoice."],["Complementary duty table","Brackets according to quarterly revenue."],
["Late card","Tax due, due date, filing date and payment date: computes CGI penalties (art. 184 and 208-I)."]]],
["Legal rules","One screen: your calculation settings on top, the legal references (sources and verification) below. “Editable if the law changes. Check on rn.ae.gov.ma.”",[
["Declaration frequency","Quarterly or monthly, option chosen at registration; change it only if you changed it on the portal."],["My main activity (cumulation)","Used for the global cumulation ceiling."],
["Services tax (%) / Trade, industry, craft tax (%)","The rates used in calculations."],["Annual ceiling services / trade (DH)","Revenue ceilings."],["Ceiling alert (%)","Threshold from which the Home gauge turns to alert."],
["Per-client threshold (DH), Withholding on excess (%)","Rule for clients exceeding the annual threshold."],["Penalty for no declaration (DH)","Amount reminded for a missed 0 declaration."],["Alert before deadline (days)","How many days before the deadline the alert triggers."],
["Global ceiling services + trade (DH)","0 = none."],["Save","Applies the values; past years keep those that applied to them."],
["Freshness and update proposal","Date of last check of built-in rules; when a signed file for a new year is available: “Apply these values” or “Keep my values”."],
["Annual review: finance law","Checklist of points to re-read every year, with a counter; tick each point once re-read."],["Year of your registration","Determines the first financial year."],
["Verified from the texts provided / To verify","Each rule with its value and source. A rule “To verify” has no decisive text: do not consider it certain; the box is for your own tracking."]]],
["Translation review","Tool to check translations (French, English, Arabic, Darija); reached through a link at the bottom of the About card.",[["Search","Filters the table."],["Export the table (CSV)","For a human reviewer."],["Show more","Loads more rows."]]],
["Display","Look and language of the interface.",[["Theme: Light, Dark, Automatic","The app starts light. Automatic follows the device theme."],["File names: O or M","Each file created ends with -O if it comes from a computer, or -M if it comes from a phone or tablet. You can open both anywhere."],["Holiday theme: Yes, No","Decoration on the home screen and tabs until 10 January 2027; “No” keeps the usual theme. Shown only during the holidays."],["Icon shortcuts","On the phone's home screen, long-press the app icon: payment received, invoice or deadlines open directly, after your password if it is on."],["Language","Changes the interface language. Invoices, summaries and CSV exports always stay in French."]]],
["Security","Your password encrypts all data on your phone. It cannot be recovered if lost (the recovery key remains valid). While no password is set, a \"Secure your app\" window offers one on Home (Later: reminded again after 3, 7, then 30 days).",[
["Turn the password on or off","Without a password: type one twice to turn it on. With a password: \"Turn off\" asks for the current password. Backups stay encrypted either way and only open elsewhere with the recovery key."],
["Change the master password","Current password, New password (12 characters minimum), Confirm, then Change."],["Lock when leaving the app","Immediately, after 1 minute or 5 minutes, as soon as the screen turns off or you switch app. Printing, an export or choosing a file do not lock for 90 seconds."],
["Danger zone","Checkbox to show “Erase and start over” on the login screen (test mode); “Reset everything” erases all data on this device after confirmation (type the requested word), with the option to keep theme and language. Use only with a backup."]]],
["Backup","Only a backup lets you recover your data if you lose or reset your phone: it is stored in this browser, which can erase it.",[
["Last backup","Date of the last exported backup (or “never”)."],["Export an encrypted backup","Produces the backup protected by your password. Buttons Download the file and Copy the text: keep it off the phone."],
["Check a backup","Choose the file (or paste the text), type the password or recovery key: the app shows the content without replacing anything. Test it at least once."],
["Move to the new address","Only shown at the old address. The steps are guided: back up, restore at the new address, compare the numbers, then confirm. Nothing is deleted and you can go back."],["Restore a backup","Replaces all current data with the file's, after confirmation; the file keeps the password and recovery key of its time."],["Open a .kves file","On a computer with the app installed: double-click your backup to open it here. Nothing is replaced before you confirm."],["Automatic backup to a folder", "On a computer (Chrome, Edge): choose a folder once (synced with Google Drive or OneDrive, or on a USB stick). After every change an encrypted copy is written there by itself; it survives even if the browser clears its data. If the browser asks for your permission again, a Resume button appears on Home."],["Automatic copies on this device", "The last 8 encrypted copies taken by the app (each day of use, new version, before an update). Go back to this copy replaces the data after confirmation, first keeping the current state; your password does not change."]]],
["Sample data","To try without risk.",[["Load sample data","Adds fictional clients and collections."],["Clear sample data","Removes only this fictional data; your real data is not touched."]]],
["Share the app","The link and code contain no data: only the app is shared, never your data.",[["Share the link / Copy the link","Sends or copies the address."],["QR code","To be scanned by another phone's camera."]]],
["Check the app","Every file of the app is signed with the owner's key. This screen recomputes the fingerprints and checks the signature.",[["Check now","Reruns the check. If anything is wrong, do not enter sensitive information and contact the owner."],["Key fingerprint","To compare with the one you noted when creating the key."]]],
["Legal pages","Disclaimer (a helping tool, not advice), privacy policy (everything stays on your device) and terms of use.",[["Read only","These pages change nothing."]]]
,["Sync with another device", "Brings together what you entered on two devices (for example your computer and your phone) with no server: they talk directly over the same Wi-Fi through an encrypted link. For each record the most recent version is kept; an automatic copy is made before applying.", [["This device starts (show my code)", "Shows a QR code. The other device scans it, then shows a reply code that you scan with Scan the reply code."], ["Scan the other device's code", "Opens the camera to read the code of the device that started, then shows the reply code to show it."], ["No camera? Use the code as text", "The same code as text, to copy and paste on the other device if a camera is missing."], ["Apply on this device", "After the exchange: shows what will be added, updated or deleted, and any duplicate invoice numbers. Tap Apply on each of the two devices."]]]
];
