// Interface translations. Stored project content remains in its original language.
const entries = [
  ['Dashboard','แดชบอร์ด'],['Projects','โครงการ'],['Project','โครงการ'],
  ['Design Management','จัดการงานออกแบบ'],['Construction Management','จัดการงานก่อสร้าง'],
  ['Project Tracking','ติดตามโครงการ'],['BOQ & Cost Management','BOQ และจัดการต้นทุน'],
  ['Procurement','จัดซื้อจัดจ้าง'],['Supplier Management','จัดการผู้จำหน่าย'],['Quality Control','ควบคุมคุณภาพ'],
  ['Documents','เอกสาร'],['Financial Management','จัดการการเงิน'],['Reports & Analytics','รายงานและวิเคราะห์'],
  ['AI Assistant','ผู้ช่วย AI'],['Notifications','การแจ้งเตือน'],['Settings','การตั้งค่า'],
  ['Workspace','พื้นที่ทำงาน'],['Management','การจัดการ'],['Insights & settings','รายงานและการตั้งค่า'],
  ['Construction platform','แพลตฟอร์มงานก่อสร้าง'],['Company workspace','พื้นที่ทำงานบริษัท'],['Local workspace','พื้นที่ทำงานภายใน'],
  ['Switch project','สลับโครงการ'],['All projects','ทุกโครงการ'],['Open navigation','เปิดเมนู'],
  ['Global search','ค้นหาทั้งระบบ'],['Search','ค้นหา'],['User settings','ตั้งค่าผู้ใช้'],['Language','ภาษา'],
  ['Public demonstration · All projects and changes are fictional and shared. Do not enter real information.','ระบบสาธิตสาธารณะ · ข้อมูลและการแก้ไขเป็นข้อมูลสมมติที่ใช้ร่วมกัน กรุณาอย่าใส่ข้อมูลจริง'],
  ['Workspace overview','ภาพรวมพื้นที่ทำงาน'],['Project command center','ศูนย์ควบคุมโครงการ'],
  ['Track design, construction and commercial performance in one workspace.','ติดตามงานออกแบบ งานก่อสร้าง และผลการดำเนินงานในที่เดียว'],
  ['New project','สร้างโครงการ'],['Performance overview','ภาพรวมผลการดำเนินงาน'],
  ['Live totals from your workspace records','ยอดรวมจากข้อมูลในพื้นที่ทำงาน'],['Total projects','โครงการทั้งหมด'],
  ['Contract value','มูลค่าสัญญา'],['Recorded revenue','รายรับที่บันทึก'],['Recorded expenses','รายจ่ายที่บันทึก'],
  ['Project portfolio','รายการโครงการ'],['Current projects and weighted progress','โครงการปัจจุบันและความคืบหน้าตามน้ำหนักงาน'],
  ['View all','ดูทั้งหมด'],['Project status','สถานะโครงการ'],['Portfolio distribution','สัดส่วนโครงการ'],
  ['Recent activity','กิจกรรมล่าสุด'],['Latest updated records','รายการที่แก้ไขล่าสุด'],['Project deadlines','กำหนดส่งโครงการ'],
  ['Upcoming contract end dates','วันสิ้นสุดสัญญาที่กำลังจะมาถึง'],['No projects yet','ยังไม่มีโครงการ'],
  ['Create a project to begin tracking its progress.','สร้างโครงการเพื่อเริ่มติดตามความคืบหน้า'],
  ['No activity yet','ยังไม่มีกิจกรรม'],['Updates will appear here as records are added.','กิจกรรมจะแสดงเมื่อมีการเพิ่มข้อมูล'],
  ['No deadlines scheduled','ยังไม่มีกำหนดส่ง'],['Add an end date to a project to see it here.','เพิ่มวันสิ้นสุดโครงการเพื่อแสดงที่นี่'],
  ['Project','โครงการ'],['Status','สถานะ'],['Progress','ความคืบหน้า'],['Open project','เปิดโครงการ'],
  ['Planning','วางแผน'],['Design','ออกแบบ'],['Construction','ก่อสร้าง'],['Completed','เสร็จสิ้น'],['On hold','พักงาน'],['At risk','มีความเสี่ยง'],
  ['Workspace records','รายการในพื้นที่ทำงาน'],['Actions','การดำเนินการ'],['All statuses','ทุกสถานะ'],
  ['Filter by status','กรองตามสถานะ'],['Search records…','ค้นหารายการ…'],['Search records','ค้นหารายการ'],
  ['Try changing the filters.','ลองเปลี่ยนตัวกรอง'],['Add a record to get started.','เพิ่มรายการเพื่อเริ่มต้น'],
  ['Design revisions','ประวัติแก้ไขแบบ'],['Revision','ฉบับแก้ไข'],['Design services','บริการออกแบบ'],['Service','บริการ'],
  ['Design revision','ฉบับแก้ไขแบบ'],
  ['Milestones','งวดงาน'],['Milestone','งวดงาน'],['Inspections','การตรวจงาน'],['Inspection','การตรวจงาน'],
  ['BOQ items','รายการ BOQ'],['BOQ item','รายการ BOQ'],['Suppliers','ผู้จำหน่าย'],['Supplier','ผู้จำหน่าย'],
  ['Materials','วัสดุ'],['Material','วัสดุ'],['Purchase requests','คำขอซื้อ'],['Purchase request','คำขอซื้อ'],
  ['Quotations','ใบเสนอราคา'],['Quotation','ใบเสนอราคา'],['Purchase orders','ใบสั่งซื้อ'],['Purchase order','ใบสั่งซื้อ'],
  ['Material receipts','รายการรับวัสดุ'],['Material receipt','รายการรับวัสดุ'],['Expenses','รายจ่าย'],['Expense','รายจ่าย'],
  ['Payments','การชำระเงิน'],['Payment','การชำระเงิน'],['Defects','ข้อบกพร่อง'],['Defect','ข้อบกพร่อง'],
  ['Warranties','การรับประกัน'],['Warranty','การรับประกัน'],['Document','เอกสาร'],['Notification','การแจ้งเตือน'],
  ['Name','ชื่อ'],['Project ID','รหัสโครงการ'],['Client','ลูกค้า'],['Project type','ประเภทโครงการ'],
  ['Building type','ประเภทอาคาร'],['Structural system','ระบบโครงสร้าง'],['Floors','จำนวนชั้น'],['Floor area (m²)','พื้นที่รวม (ตร.ม.)'],
  ['Rooms','จำนวนห้อง'],['Location','สถานที่'],['Project manager','ผู้จัดการโครงการ'],['Design team','ทีมออกแบบ'],
  ['Construction team','ทีมก่อสร้าง'],['Start date','วันที่เริ่ม'],['End date','วันที่สิ้นสุด'],['Notes','หมายเหตุ'],
  ['Stage','ขั้นตอน'],['Revision number','เลขฉบับแก้ไข'],['Prepared date','วันที่จัดทำ'],['Presentation date','วันที่นำเสนอ'],
  ['Responsible person','ผู้รับผิดชอบ'],['Client feedback','ความคิดเห็นลูกค้า'],['Materials and colors','วัสดุและสี'],
  ['Service fee','ค่าบริการ'],['Deposit','เงินมัดจำ'],['Handover date','วันที่ส่งมอบ'],['Milestone number','เลขงวดงาน'],
  ['Responsible team','ทีมรับผิดชอบ'],['Labor cost','ค่าแรง'],['Budget allocation','งบประมาณที่จัดสรร'],
  ['Progress weight','น้ำหนักความคืบหน้า'],['Payment percentage','สัดส่วนการชำระเงิน'],['Completed date','วันที่เสร็จ'],
  ['Progress (%)','ความคืบหน้า (%)'],['Checklist (one item per line)','รายการตรวจสอบ (บรรทัดละรายการ)'],
  ['Holidays (YYYY-MM-DD, one per line)','วันหยุด (YYYY-MM-DD บรรทัดละวัน)'],
  ['Inspection date','วันที่ตรวจงาน'],['Inspector','ผู้ตรวจสอบ'],['Work inspected','งานที่ตรวจ'],
  ['Corrective actions','การแก้ไข'],['Item number','เลขรายการ'],['Work category','หมวดงาน'],
  ['Quantity','ปริมาณ'],['Unit','หน่วย'],['Material per unit','ค่าวัสดุต่อหน่วย'],['Labor per unit','ค่าแรงต่อหน่วย'],
  ['Subcontract per unit','ค่าผู้รับเหมาช่วงต่อหน่วย'],['Actual cost','ต้นทุนจริง'],['Estimated total','ต้นทุนประมาณรวม'],
  ['Contact person','ผู้ติดต่อ'],['Email','อีเมล'],['Phone','โทรศัพท์'],['Address','ที่อยู่'],
  ['Material code','รหัสวัสดุ'],['Opening stock quantity','ยอดวัสดุตั้งต้น'],['Reference unit cost','ต้นทุนอ้างอิงต่อหน่วย'],
  ['Required date','วันที่ต้องการใช้'],['Quotation number','เลขใบเสนอราคา'],['Quoted amount','ราคาเสนอ'],
  ['Valid until','ใช้ได้ถึง'],['Order number','เลขใบสั่งซื้อ'],['Order amount','มูลค่าสั่งซื้อ'],['Delivery date','วันส่งมอบ'],
  ['Purchase order','ใบสั่งซื้อ'],['Received quantity','ปริมาณรับ'],['Received date','วันที่รับ'],['Received by','ผู้รับ'],
  ['Category','หมวดหมู่'],['Amount','จำนวนเงิน'],['Expense date','วันที่จ่ายค่าใช้จ่าย'],['Direction','ทิศทางเงิน'],
  ['Payment date','วันที่ชำระ'],['Due date','ครบกำหนด'],['Provider','ผู้ให้บริการ'],['Priority','ความสำคัญ'],['Recipient','ผู้รับ'],
  ['Residential Building','อาคารพักอาศัย'],['Commercial Building','อาคารพาณิชย์'],['Office Building','อาคารสำนักงาน'],
  ['Retail Shop','ร้านค้าปลีก'],['Kiosk','คีออสก์'],['Exhibition Booth','บูธจัดแสดง'],['Interior Design','ออกแบบตกแต่งภายใน'],
  ['Renovation','ปรับปรุงอาคาร'],['2D Floor Plan','แปลน 2 มิติ'],['3D Model','โมเดล 3 มิติ'],
  ['Draft','ฉบับร่าง'],['Presented','นำเสนอแล้ว'],['Approved','อนุมัติแล้ว'],['Revision requested','ขอแก้ไข'],
  ['Planned','วางแผนไว้'],['In progress','กำลังดำเนินการ'],['Delayed','ล่าช้า'],['Pending','รอดำเนินการ'],
  ['Passed','ผ่าน'],['Failed','ไม่ผ่าน'],['Action required','ต้องดำเนินการ'],['Requested','ร้องขอแล้ว'],
  ['Quoted','เสนอราคาแล้ว'],['Ordered','สั่งซื้อแล้ว'],['Delivered','ส่งมอบแล้ว'],['Cancelled','ยกเลิก'],
  ['Received','ได้รับแล้ว'],['Selected','เลือกแล้ว'],['Expired','หมดอายุ'],['Closed','ปิดแล้ว'],['Open','เปิดอยู่'],
  ['Active','ใช้งานอยู่'],['Paid','ชำระแล้ว'],['Incoming','รับเข้า'],['Outgoing','จ่ายออก'],['Pending approval','รออนุมัติ'],
  ['Rejected','ไม่อนุมัติ'],['Unread','ยังไม่อ่าน'],['Read','อ่านแล้ว'],['Normal','ปกติ'],['Important','สำคัญ'],['Urgent','เร่งด่วน'],
  ['Piece','ชิ้น'],['Set','ชุด'],['Meter','เมตร'],['Square Meter','ตารางเมตร'],['Cubic Meter','ลูกบาศก์เมตร'],
  ['Kilogram','กิโลกรัม'],['Lump Sum','เหมารวม'],['Material','วัสดุ'],['Labor','แรงงาน'],['Subcontractor','ผู้รับเหมาช่วง'],
  ['Operations','ดำเนินงาน'],['Other','อื่น ๆ'],['Construction Contract','สัญญาก่อสร้าง'],['Design Contract','สัญญาออกแบบ'],
  ['Construction Drawing','แบบก่อสร้าง'],['Shop Drawing','แบบขยายงาน'],['Material Specification','ข้อกำหนดวัสดุ'],
  ['Inspection Report','รายงานตรวจงาน'],['Site Photo','ภาพหน้างาน'],['Rendering','ภาพเรนเดอร์'],
  ['Payment Record','บันทึกการชำระเงิน'],['Handover','ส่งมอบ'],['Additional','เพิ่มเติม'],
  ['Construction overview','ภาพรวมงานก่อสร้าง'],['Contract schedule and weighted milestone progress','กำหนดการสัญญาและความคืบหน้าตามน้ำหนักงวดงาน'],
  ['No projects','ไม่มีโครงการ'],['Dates not set','ยังไม่กำหนดวันที่'],['Time elapsed','เวลาที่ผ่านไป'],
  ['Weighted progress','ความคืบหน้าตามน้ำหนัก'],['Reports & Analytics','รายงานและวิเคราะห์'],
  ['Insights','ข้อมูลวิเคราะห์'],['Totals calculated from recorded workspace data.','ยอดรวมคำนวณจากข้อมูลที่บันทึก'],
  ['Print / PDF','พิมพ์ / PDF'],['BOQ estimate','ประมาณการ BOQ'],['Recorded profit','กำไรที่บันทึก'],
  ['Project progress','ความคืบหน้าโครงการ'],['Report exports','ส่งออกรายงาน'],
  ['Revenue and expenses','รายรับและรายจ่าย'],['Monthly recorded amounts · Select a month for details','ยอดรายเดือน · เลือกเดือนเพื่อดูรายละเอียด'],
  ['Revenue','รายรับ'],['No monthly records','ไม่มีรายการรายเดือน'],['Add dated payments and expenses to populate this chart.','เพิ่มวันที่ชำระเงินและรายจ่ายเพื่อแสดงกราฟ'],
  ['Progress history','ประวัติความคืบหน้า'],['No progress history','ยังไม่มีประวัติความคืบหน้า'],
  ['Milestone updates create progress records.','การแก้ไขงวดงานจะสร้างประวัติความคืบหน้า'],
  ['Recorded milestone updates','การเปลี่ยนแปลงงวดงานที่บันทึก'],['Select a point for its recorded value.','เลือกจุดเพื่อดูค่าที่บันทึก'],
  ['Weighted project progress history','ประวัติความคืบหน้าโครงการตามน้ำหนัก'],['Progress record','บันทึกความคืบหน้า'],
  ['Intelligence','ผู้ช่วยอัจฉริยะ'],['Review summaries based on the selected workspace or project.','ดูสรุปจากพื้นที่ทำงานหรือโครงการที่เลือก'],
  ['Question','คำถาม'],['Summarize project progress and pending work','สรุปความคืบหน้าและงานที่ค้างอยู่'],
  ['External providers receive the selected aggregate project data when you submit.','เมื่อส่งคำถาม ผู้ให้บริการภายนอกจะได้รับข้อมูลสรุปโครงการที่เลือก'],
  ['Generate summary','สร้างสรุป'],['Generating summary…','กำลังสร้างสรุป…'],['Local summary','สรุปในระบบ'],
  ['Workspace preferences','การตั้งค่าพื้นที่ทำงาน'],['Manage profile, company branding and appearance.','จัดการโปรไฟล์ โลโก้บริษัท และรูปแบบหน้าจอ'],
  ['Personal profile','โปรไฟล์ส่วนตัว'],['Name, contact details and profile image.','ชื่อ ข้อมูลติดต่อ และรูปโปรไฟล์'],
  ['Edit profile','แก้ไขโปรไฟล์'],['Company profile','ข้อมูลบริษัท'],['Company details have not been set.','ยังไม่ได้ตั้งค่าข้อมูลบริษัท'],
  ['Edit company','แก้ไขข้อมูลบริษัท'],['Branding','ตราสัญลักษณ์'],['Preview platform and company logos.','ดูตัวอย่างโลโก้แพลตฟอร์มและบริษัท'],
  ['Platform logo','โลโก้แพลตฟอร์ม'],['Company logo','โลโก้บริษัท'],['Appearance','รูปแบบหน้าจอ'],['Customize theme','ปรับแต่งธีม'],
  ['Workspace backup','สำรองพื้นที่ทำงาน'],['Download the database and uploaded project files. Restore instructions are in the README.','ดาวน์โหลดฐานข้อมูลและไฟล์โครงการ ดูวิธีกู้คืนใน README'],
  ['Download backup','ดาวน์โหลดข้อมูลสำรอง'],['Full name','ชื่อและนามสกุล'],['Nickname','ชื่อเล่น'],['Position','ตำแหน่ง'],
  ['Username','ชื่อผู้ใช้'],['Signature','ลายเซ็น'],['Additional information','ข้อมูลเพิ่มเติม'],
  ['Company name','ชื่อบริษัท'],['Thai company name','ชื่อบริษัทภาษาไทย'],['English company name','ชื่อบริษัทภาษาอังกฤษ'],
  ['Tax ID','เลขประจำตัวผู้เสียภาษี'],['Website','เว็บไซต์'],['Authorized signatory','ผู้มีอำนาจลงนาม'],['Company document notes','ข้อมูลเอกสารบริษัท'],
  ['Primary background','พื้นหลังหลัก'],['Secondary background','พื้นหลังรอง'],['Navigation bar','แถบนำทาง'],['Sidebar','แถบเมนูด้านข้าง'],
  ['Primary button','ปุ่มหลัก'],['Secondary button','ปุ่มรอง'],['Text','ข้อความ'],['Border','เส้นขอบ'],['Highlight','สีเน้น'],
  ['Icons','ไอคอน'],['Secondary text','ข้อความรอง'],['Card corners (px)','ความโค้งมุมการ์ด (พิกเซล)'],
  ['Shadow intensity','ความเข้มเงา'],['Surface opacity','ความทึบพื้นผิว'],['Background texture','ลวดลายพื้นหลัง'],
  ['Changes preview immediately. Save to keep them.','ดูตัวอย่างการเปลี่ยนแปลงได้ทันที กดบันทึกเพื่อเก็บค่า'],
  ['Reset','รีเซ็ต'],['Restore default','คืนค่าเริ่มต้น'],['Set company default','ตั้งเป็นค่าเริ่มต้นบริษัท'],['Save theme','บันทึกธีม'],
  ['Dark','มืด'],['Light','สว่าง'],['Black & Gold','ดำและทอง'],['Black & Silver','ดำและเงิน'],['Carbon Fiber','คาร์บอนไฟเบอร์'],
  ['none','ไม่มี'],['grid','ตาราง'],['carbon','คาร์บอน'],['Custom','กำหนดเอง'],
  ['Profile image','รูปโปรไฟล์'],['Choose image or drop a file here','เลือกรูปหรือลากไฟล์มาวาง'],['Image preview','ตัวอย่างรูปภาพ'],
  ['Zoom','ซูม'],['Horizontal position','ตำแหน่งแนวนอน'],['Vertical position','ตำแหน่งแนวตั้ง'],
  ['Display width','ความกว้างแสดงผล'],['left','ซ้าย'],['center','กลาง'],['right','ขวา'],['Default image','รูปเริ่มต้น'],
  ['Document versions','เวอร์ชันเอกสาร'],['Upload new version','อัปโหลดเวอร์ชันใหม่'],['Upload version','อัปโหลดเวอร์ชัน'],
  ['No versions','ยังไม่มีเวอร์ชัน'],['Upload the first file for this document.','อัปโหลดไฟล์แรกของเอกสารนี้'],
  ['Preview','ดูตัวอย่าง'],['File preview','ตัวอย่างไฟล์'],['PDF preview','ตัวอย่าง PDF'],
  ['Project, document, supplier…','โครงการ เอกสาร ผู้จำหน่าย…'],['Search workspace records','ค้นหาข้อมูลในพื้นที่ทำงาน'],
  ['Enter a name or identifier to search.','กรอกชื่อหรือรหัสเพื่อค้นหา'],['No results','ไม่พบผลลัพธ์'],['Try a different search.','ลองค้นหาด้วยคำอื่น'],
  ['Open','เปิด'],['Select','เลือก'],['Select…','เลือก…'],['Close','ปิด'],['Cancel','ยกเลิก'],['Save','บันทึก'],
  ['Edit','แก้ไข'],['Delete','ลบ'],['Delete record','ลบรายการ'],['Mark completed','ทำเครื่องหมายว่าเสร็จ'],
  ['Complete milestone','ยืนยันงวดงานเสร็จสิ้น'],['Confirm completion','ยืนยันเสร็จสิ้น'],['Milestone checklist','รายการตรวจสอบงวดงาน'],
  ['Save checklist','บันทึกรายการตรวจสอบ'],['Mark read','ทำเครื่องหมายว่าอ่านแล้ว'],['Open related records','เปิดรายการที่เกี่ยวข้อง'],
  ['Automatic alerts','การแจ้งเตือนอัตโนมัติ'],['Calculated from project records','คำนวณจากข้อมูลโครงการ'],
  ['No automatic alerts','ไม่มีการแจ้งเตือนอัตโนมัติ'],['Deadlines, approvals and budget alerts will appear here.','กำหนดส่ง การอนุมัติ และการแจ้งเตือนงบประมาณจะแสดงที่นี่'],
  ['Record saved','บันทึกรายการแล้ว'],['Record deleted','ลบรายการแล้ว'],['Milestone completed','งวดงานเสร็จสิ้นแล้ว'],
  ['Marked read','ทำเครื่องหมายว่าอ่านแล้ว'],['Alert marked read','อ่านการแจ้งเตือนแล้ว'],['Default restored','คืนค่าเริ่มต้นแล้ว'],
  ['Theme saved','บันทึกธีมแล้ว'],['Company default saved','บันทึกค่าเริ่มต้นบริษัทแล้ว'],['Default theme restored','คืนค่าธีมเริ่มต้นแล้ว'],
  ['Settings saved','บันทึกการตั้งค่าแล้ว'],['Image saved','บันทึกรูปภาพแล้ว'],['Version uploaded','อัปโหลดเวอร์ชันแล้ว'],
  ['Checklist saved','บันทึกรายการตรวจสอบแล้ว'],['Workspace unavailable','ไม่สามารถเปิดพื้นที่ทำงาน'],['Retry','ลองอีกครั้ง'],
  ['Record not found','ไม่พบรายการ'],['Request failed','คำขอไม่สำเร็จ'],['Choose a file','กรุณาเลือกไฟล์'],
  ['Choose an image','กรุณาเลือกรูปภาพ'],['Image must be smaller than 5 MB','รูปภาพต้องมีขนาดไม่เกิน 5 MB'],
  ['File must be smaller than 12 MB','ไฟล์ต้องมีขนาดไม่เกิน 12 MB'],
  ['Enter start and end dates to calculate duration.','กรอกวันเริ่มและสิ้นสุดเพื่อคำนวณระยะเวลา'],
  ['2D plan approved. Review agreed revision scope before proceeding.','แบบ 2 มิติได้รับอนุมัติแล้ว โปรดตรวจสอบขอบเขตการแก้ไขตามข้อตกลง']
];
const dictionary=new Map(entries.map(([en,th])=>[en.toLowerCase(),th]));
for (const [en,th] of [
  ['Upload BOQ file','อัปโหลดไฟล์ BOQ'],['BOQ files','ไฟล์ BOQ'],
  ['Files attached to projects and BOQ items.','ไฟล์ที่แนบกับโครงการและรายการ BOQ'],
  ['No BOQ files','ยังไม่มีไฟล์ BOQ'],['Upload a file to attach it to a project or BOQ item.','อัปโหลดไฟล์เพื่อแนบกับโครงการหรือรายการ BOQ'],
  ['No specific BOQ item','ไม่ระบุรายการ BOQ'],['Select Project','เลือกโครงการ'],['File','ไฟล์'],
  ['All file types are supported. Maximum file size 12 MB.','รองรับไฟล์ทุกชนิด ขนาดไม่เกิน 12 MB'],
  ['Upload','อัปโหลด'],['File uploaded','อัปโหลดไฟล์แล้ว'],['Download','ดาวน์โหลด'],
  ['Attachments','ไฟล์แนบ'],['Files for this section and its records.','ไฟล์สำหรับหมวดนี้และรายการในหมวด'],
  ['Upload file','อัปโหลดไฟล์'],['No specific project','ไม่ระบุโครงการ'],['No specific record','ไม่ระบุรายการ'],['Record','รายการ']
  ,['Install app','ติดตั้งแอป'],['Install NINTH AECX','ติดตั้ง NINTH AECX'],
  ['Open this page in your device browser to add NINTH AECX to your home screen.','เปิดหน้านี้ในเบราว์เซอร์ของอุปกรณ์เพื่อเพิ่ม NINTH AECX ไปยังหน้าจอโฮม'],
  ['iPhone and iPad','iPhone และ iPad'],
  ['In Safari, tap Share, then Add to Home Screen and confirm Add.','ใน Safari กดแชร์ เลือกเพิ่มไปยังหน้าจอโฮม แล้วกดยืนยันเพิ่ม'],
  ['In Chrome, open the menu, then tap Install app or Add to Home screen.','ใน Chrome เปิดเมนู แล้วเลือกติดตั้งแอปหรือเพิ่มไปยังหน้าจอหลัก'],
  ['On desktop, use the install icon in the browser address bar if available.','บนคอมพิวเตอร์ กดไอคอนติดตั้งในแถบที่อยู่ของเบราว์เซอร์หากมี'],
  ['Automatic backup ready','พร้อมสำรองอัตโนมัติ'],['Saved on this device','บันทึกสำรองบนอุปกรณ์นี้แล้ว'],
  ['Device backup unavailable','สำรองบนอุปกรณ์ไม่ได้'],['Previous device backup kept','เก็บข้อมูลสำรองเดิมบนอุปกรณ์ไว้'],
  ['Download device backup','ดาวน์โหลดข้อมูลสำรองบนอุปกรณ์']
  ,['Import backup','นำเข้าข้อมูลสำรอง'],['Backup ZIP','ไฟล์สำรอง ZIP'],
  ['Import a NINTH AECX backup only if you are authorized to share its contents in this public demo.','นำเข้าเฉพาะข้อมูลสำรอง NINTH AECX ที่คุณมีสิทธิ์แบ่งปันในระบบสาธิตสาธารณะนี้'],
  ['Import replaces the initial sample data for everyone. It is available only before any changes are made.','การนำเข้าจะแทนข้อมูลตัวอย่างเริ่มต้นสำหรับทุกคน ใช้ได้ก่อนมีการแก้ไขเท่านั้น'],
  ['Choose a backup','กรุณาเลือกไฟล์สำรอง'],['Backup must be smaller than 180 MB','ข้อมูลสำรองต้องมีขนาดไม่เกิน 180 MB'],
  ['Workspace already contains changes','พื้นที่ทำงานมีการเปลี่ยนแปลงแล้ว']
]) dictionary.set(en.toLowerCase(),th);
export function translate(text,language='en') {
  if (language!=='th' || typeof text!=='string') return text;
  const key=text.trim(), direct=dictionary.get(key.toLowerCase());
  if (direct) return direct;
  let m;
  if ((m=key.match(/^View attachments \((\d+)\)$/))) return 'ดูไฟล์แนบ ('+m[1]+')';
  if ((m=key.match(/^(.+) \*$/))) {
    const label=dictionary.get(m[1].toLowerCase());
    if (label) return label+' *';
  }
  if ((m=key.match(/^· (Read|Unread)$/))) return '· '+dictionary.get(m[1].toLowerCase());
  if ((m=key.match(/^(Add|Edit|Delete|Select) (.+)$/i))) {
    const noun=dictionary.get(m[2].toLowerCase());
    const verb={add:'เพิ่ม',edit:'แก้ไข',delete:'ลบ',select:'เลือก'}[m[1].toLowerCase()];
    if (noun) return verb+' '+noun;
  }
  if ((m=key.match(/^Manage and review (.+) connected to your workspace\.$/i))) {
    const noun=dictionary.get(m[1].toLowerCase());
    if (noun) return 'จัดการและตรวจสอบ'+noun+'ในพื้นที่ทำงาน';
  }
  if ((m=key.match(/^No (.+) found$/i))) {
    const noun=dictionary.get(m[1].toLowerCase());
    if (noun) return 'ไม่พบ'+noun;
  }
  if ((m=key.match(/^(\d+) of (\d+) days elapsed · (\d+) days remaining$/)))
    return 'ผ่านไป '+m[1]+' จาก '+m[2]+' วัน · เหลือ '+m[3]+' วัน';
  if ((m=key.match(/^Time elapsed (.+) · Weighted progress (.+)$/)))
    return 'เวลาที่ผ่านไป '+m[1]+' · ความคืบหน้าตามน้ำหนัก '+m[2];
  if ((m=key.match(/^Estimated total: (.+) · Remaining: (.+)$/)))
    return 'ต้นทุนประมาณรวม '+m[1]+' · คงเหลือ '+m[2];
  if ((m=key.match(/^Planned duration: (\d+) calendar days · (\d+) working days$/)))
    return 'ระยะเวลาตามแผน '+m[1]+' วันปฏิทิน · '+m[2]+' วันทำงาน';
  if ((m=key.match(/^Confirm that (.+) is 100% complete\.$/))) return 'ยืนยันว่า '+m[1]+' เสร็จสิ้น 100%';
  if ((m=key.match(/^Monthly detail · (.+)$/))) return 'รายละเอียดรายเดือน · '+m[1];
  if ((m=key.match(/^(Overdue: |Deadline approaching: |Expenses exceed BOQ estimate: |Document pending approval: |Purchase request pending: |Inspection needs action: |Payment due: )(.+)$/))) {
    const prefix={'Overdue: ':'เกินกำหนด: ','Deadline approaching: ':'ใกล้ครบกำหนด: ',
      'Expenses exceed BOQ estimate: ':'รายจ่ายเกินประมาณการ BOQ: ','Document pending approval: ':'เอกสารรออนุมัติ: ',
      'Purchase request pending: ':'คำขอซื้อรอดำเนินการ: ','Inspection needs action: ':'งานตรวจต้องดำเนินการ: ','Payment due: ':'ครบกำหนดชำระ: '};
    return prefix[m[1]]+m[2];
  }
  if ((m=key.match(/^(.+) is required$/))) return (dictionary.get(m[1].toLowerCase()) || m[1])+'จำเป็นต้องกรอก';
  return text;
}
const escapeHtml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const decode=s=>s.replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&#39;',"'");
function translatePart(value) {
  const m=value.match(/^(\s*)([\s\S]*?)(\s*)$/);
  if (!m || !m[2]) return value;
  const original=decode(m[2]), translated=translate(original,'th');
  return translated===original?value:m[1]+escapeHtml(translated)+m[3];
}
export function localizeHtml(html,language='en') {
  if (language!=='th') return html;
  const protectedParts=[];
  // Preserve user-entered content and textarea values.
  html=html.replace(/<span translate="no">[^<]*<\/span>|<textarea\b[^>]*>[\s\S]*?<\/textarea>|<option\b[^>]*translate="no"[^>]*>[^<]*<\/option>/g,part=>{
    const marker='\u0001'+protectedParts.length+'\u0002'; protectedParts.push(part); return marker;
  });
  // An option without a value uses its text as its value in HTML.
  html=html.replace(/<option\b([^>]*)>([^<]*)<\/option>/g,(whole,attrs,label)=>
    '<option'+attrs+(/\bvalue\s*=/.test(attrs)?'':' value="'+label+'"')+'>'+label+'</option>');
  html=html.split(/(<[^>]*>)/g).map(part=>{
    if (part.startsWith('<')) return part.replace(/\b(aria-label|title|placeholder|data-label|alt)="([^"]*)"/g,
      (whole,name,value)=>name+'="'+translatePart(value)+'"');
    return translatePart(part);
  }).join('');
  return html.replace(/\u0001(\d+)\u0002/g,(_,n)=>protectedParts[Number(n)]);
}
