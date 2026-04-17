function doPost(e) {
  try {
    // Parse the JSON payload sent from our Node.js backend
    var data = JSON.parse(e.postData.contents);
    
    var to = data.to;
    var utilityName = data.utilityName;
    var date = data.date;
    var time = data.time;
    var receiptUrl = data.receiptUrl;
    var status = data.status || "Confirmed"; // Default to Confirmed if omitted

    var isCancelled = status === "Cancelled";
    var subject = (isCancelled ? "Booking Cancelled: " : "Booking Confirmed: ") + utilityName;
    var headerColor = isCancelled ? "#ff4a4a" : "#10b981";
    var headerText = isCancelled ? "❌ Booking Cancelled" : "✅ Booking Confirmed!";
    
    var bodyText = isCancelled 
        ? "Your utility reservation has been successfully cancelled. The slot has been released." 
        : "Your utility reservation was successfully processed through our Multi-Cloud platform. Here are your details:";

    var htmlBody = `
      <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f7f9fc;">
        <div style="background-color: white; padding: 30px; border-radius: 10px; max-width: 600px; margin: 0 auto; box-shadow: 0px 4px 10px rgba(0,0,0,0.1);">
            <h2 style="${'color: ' + headerColor + ';'}">${headerText}</h2>
            <p>Hi there,</p>
            <p>${bodyText}</p>
            <ul>
                <li><strong>Utility:</strong> ${utilityName}</li>
                <li><strong>Date:</strong> ${date}</li>
                <li><strong>Time:</strong> ${time}</li>
            </ul>
            <br/>
            ${(!isCancelled && receiptUrl) ? `<p>You can view and download your official PDF receipt hosted on Azure at the following link:</p>
            <a href="${receiptUrl}" style="display:inline-block; padding:10px 15px; background:#10b981; color:white; text-decoration:none; border-radius:5px;">📄 View Azure Receipt</a>` : ''}
            <br/><br/>
            <p style="color: #666; font-size: 12px;">Automated from Google Cloud Apps Script.</p>
        </div>
      </div>
    `;

    // Native Google Apps Script Mail API
    MailApp.sendEmail({
      to: to,
      subject: subject,
      htmlBody: htmlBody
    });

    return ContentService.createTextOutput(JSON.stringify({ success: true, message: isCancelled ? "Cancellation Email dispatched!" : "Confirmation Email dispatched!" }))
                         .setMimeType(ContentService.MimeType.JSON);

  } catch(err) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: err.toString() }))
                         .setMimeType(ContentService.MimeType.JSON);
  }
}
