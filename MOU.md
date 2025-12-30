# MEMORANDUM OF UNDERSTANDING

## Between

**DIVALASER SOFTWARE SOLUTION**  
(hereinafter referred to as "the Developer" or "Divalaser")

## And

**CMPS - PHARMACIE**  
Centre Médico-Pharmaceutique Spécialisé  
(hereinafter referred to as "the Client" or "CMPS")

---

**Date of Agreement:** December 28, 2025  
**Project Name:** CMPS Pharmacy Management System  
**Project Code:** CMPS-PMS-2025

---

## Table of Contents

1. [Preamble](#preamble)
2. [Definitions](#definitions)
3. [Purpose and Scope](#purpose-and-scope)
4. [Project Objectives](#project-objectives)
5. [Deliverables](#deliverables)
6. [Project Timeline](#project-timeline)
7. [Roles and Responsibilities](#roles-and-responsibilities)
8. [Financial Terms](#financial-terms)
9. [Intellectual Property Rights](#intellectual-property-rights)
10. [Confidentiality](#confidentiality)
11. [Data Protection and Privacy](#data-protection-and-privacy)
12. [System Maintenance and Support](#system-maintenance-and-support)
13. [Training and Knowledge Transfer](#training-and-knowledge-transfer)
14. [Quality Assurance](#quality-assurance)
15. [Change Management](#change-management)
16. [Dispute Resolution](#dispute-resolution)
17. [Termination](#termination)
18. [Force Majeure](#force-majeure)
19. [Warranties and Limitations](#warranties-and-limitations)
20. [General Provisions](#general-provisions)
21. [Signatures](#signatures)

---

## 1. Preamble

**WHEREAS**, CMPS operates four pharmacy locations in Lubumbashi, Democratic Republic of Congo, providing pharmaceutical services to the local community;

**WHEREAS**, CMPS requires a modern, comprehensive pharmacy management system to streamline operations, improve inventory tracking, and enhance customer service across all locations;

**WHEREAS**, Divalaser Software Solution is a software development company specializing in custom business management solutions with expertise in healthcare and pharmaceutical systems;

**WHEREAS**, both parties wish to enter into a collaborative agreement for the development, deployment, and maintenance of a custom pharmacy management system;

**NOW, THEREFORE**, in consideration of the mutual covenants and agreements contained herein, the parties agree as follows:

---

## 2. Definitions

For the purposes of this Memorandum of Understanding, the following terms shall have the meanings set forth below:

**"System"** refers to the CMPS Pharmacy Management System, including all software components, databases, user interfaces, and associated documentation.

**"Deliverables"** means all work products, documentation, source code, executable files, and materials to be provided by the Developer to the Client under this agreement.

**"Go-Live Date"** means the date on which the System is deployed to production and becomes operational for daily use by CMPS staff.

**"Acceptance"** means the formal approval by the Client that the System meets the specified requirements and is ready for production use.

**"Support Period"** means the period during which the Developer provides maintenance, bug fixes, and technical support as specified in this agreement.

**"Confidential Information"** includes all proprietary information, trade secrets, business data, technical specifications, and other sensitive information disclosed by either party.

**"User"** refers to any CMPS employee or authorized personnel who will use the System in the course of their duties.

**"Location"** refers to any of the four CMPS pharmacy branches: CMPS Kambove, CMPS Révolution, CMPS ISP, and CMPS Hypnose.

---

## 3. Purpose and Scope

### 3.1 Purpose

The purpose of this Memorandum of Understanding is to establish a framework for collaboration between Divalaser Software Solution and CMPS for the development and implementation of a comprehensive pharmacy management system. This agreement outlines the mutual expectations, responsibilities, and commitments of both parties throughout the project lifecycle.

### 3.2 Scope of Work

The Developer agrees to design, develop, test, deploy, and maintain a web-based pharmacy management system that will enable CMPS to efficiently manage the following operational areas:

**Inventory Management:** Real-time tracking of pharmaceutical products across all four locations, including batch numbers, expiry dates, stock levels, and reorder points. The system will support multi-location inventory with automatic alerts for low stock and expiring products.

**Sales and Point-of-Sale:** A comprehensive sales module that records customer transactions, supports multiple payment methods (cash, card, mobile money), automatically deducts inventory, and maintains detailed sales history for reporting and analysis.

**Procurement and Purchase Orders:** Complete purchase order management from creation through approval, receipt, and inventory updates. The system will track supplier relationships, order history, and automate inventory adjustments upon receipt of goods.

**Stock Transfers:** Inter-location stock transfer functionality with approval workflows, tracking of items in transit, and automatic inventory adjustments at both source and destination locations.

**Employee Management:** Staff records management including role assignments, location assignments, contact information, and activity tracking for audit purposes.

**Supplier Management:** Comprehensive supplier database with contact information, payment terms, origin classification (Local, Kinshasa, South Africa, Europe), and transaction history.

**Barcode Integration:** Support for both USB barcode scanners and camera-based scanning for product identification, stock reception, sales, and label generation. The system will validate multiple barcode formats including EAN-13, EAN-8, CODE128, CODE39, and UPC-A.

**Reporting and Analytics:** Interactive dashboard with key performance indicators, sales trends, inventory valuation, expiring products alerts, and PDF report generation for management decision-making.

**Security and Audit:** PIN-based authentication system with role-based access control, comprehensive audit logging of all system activities, and data backup mechanisms.

**Multi-Language Support:** The system will operate primarily in French to accommodate the local user base, with the flexibility to add additional languages if required.

### 3.3 Exclusions

The following items are explicitly excluded from the scope of this agreement unless otherwise agreed upon in writing by both parties:

- Hardware procurement and installation (computers, servers, networking equipment, barcode scanners)
- Internet connectivity and telecommunications infrastructure
- Third-party software licenses not specifically included in the project budget
- Data migration from existing systems (if applicable)
- Custom integrations with external systems not specified in the original requirements
- Physical security measures for hardware and facilities
- Training materials in languages other than French and English

---

## 4. Project Objectives

The primary objectives of this project are to:

**Operational Efficiency:** Reduce manual data entry and paperwork by automating inventory tracking, sales recording, and reporting processes. The system aims to reduce administrative overhead by at least 40% compared to current manual processes.

**Inventory Accuracy:** Achieve real-time visibility of stock levels across all locations with an accuracy rate of 98% or higher. The system will minimize stock discrepancies through automated tracking and regular reconciliation.

**Financial Control:** Improve financial oversight through accurate tracking of purchases, sales, and inventory valuation. The system will provide real-time financial reports and support better cash flow management.

**Regulatory Compliance:** Ensure compliance with pharmaceutical regulations in the Democratic Republic of Congo, including proper documentation of controlled substances, expiry date tracking, and audit trails.

**Customer Service:** Enhance customer service by reducing transaction times, minimizing out-of-stock situations, and providing accurate product information at the point of sale.

**Data-Driven Decision Making:** Empower management with actionable insights through comprehensive reporting and analytics, enabling strategic decisions about inventory levels, pricing, supplier selection, and expansion opportunities.

**Scalability:** Design the system to accommodate future growth, including the addition of new pharmacy locations, product lines, and features without requiring a complete system redesign.

---

## 5. Deliverables

The Developer shall provide the following deliverables to the Client:

### 5.1 Software Deliverables

**Web Application:** A fully functional web-based pharmacy management system accessible through modern web browsers (Chrome, Firefox, Safari, Edge) on desktop and mobile devices. The application will be responsive and optimized for various screen sizes.

**Database System:** A robust PostgreSQL database with properly designed schema, relationships, indexes, and constraints to ensure data integrity and optimal performance. The database will include all necessary tables for locations, employees, suppliers, products, inventory, sales, purchase orders, stock transfers, and audit logs.

**Source Code:** Complete source code for both frontend and backend components, including all custom libraries, utilities, and helper functions. The code will be well-documented with inline comments and follow industry best practices for maintainability.

**API Documentation:** Comprehensive documentation of all tRPC procedures (API endpoints), including input parameters, output formats, error codes, and usage examples. This documentation will enable future developers to understand and extend the system.

### 5.2 Documentation Deliverables

**Technical Documentation:** Detailed technical documentation covering system architecture, database schema, API specifications, deployment procedures, and troubleshooting guides. This document will serve as a reference for system administrators and developers.

**User Manual:** Step-by-step user guide in French covering all system features, workflows, and common tasks. The manual will include screenshots, examples, and best practices for each module.

**Administrator Guide:** Comprehensive guide for system administrators covering installation, configuration, user management, backup procedures, security settings, and system maintenance.

**Training Materials:** Presentation slides, video tutorials, and hands-on exercises for training CMPS staff on system usage. Materials will be provided in both French and English.

### 5.3 Deployment Deliverables

**Production Environment:** Fully configured production environment hosted on the Manus platform with appropriate security settings, SSL certificates, and performance optimization.

**Database Migration Scripts:** Scripts and procedures for migrating existing data (if applicable) from current systems to the new database.

**Backup and Recovery Procedures:** Documented procedures for regular database backups, system snapshots, and disaster recovery.

### 5.4 Training Deliverables

**On-Site Training Sessions:** Three full-day training sessions for CMPS staff covering system usage, workflows, and best practices. Training will be conducted at CMPS locations in Lubumbashi.

**Administrator Training:** Specialized training for designated system administrators covering advanced features, user management, system configuration, and troubleshooting.

**Training Certification:** Certificates of completion for all staff members who successfully complete the training program.

---

## 6. Project Timeline

The project will be executed in phases over a period of approximately six months from the date of this agreement. The timeline is structured as follows:

### Phase 1: Requirements Analysis and Design (Weeks 1-4)

**Week 1-2:** Conduct detailed requirements gathering sessions with CMPS management and key staff members. Document current workflows, pain points, and desired features. Create user personas and use case scenarios.

**Week 3-4:** Design database schema, system architecture, and user interface mockups. Present designs to CMPS for review and approval. Incorporate feedback and finalize specifications.

**Deliverable:** Requirements specification document, database design, system architecture diagram, and UI mockups.

### Phase 2: Core Development (Weeks 5-12)

**Week 5-6:** Develop database schema and backend API infrastructure. Implement authentication system and core data models.

**Week 7-8:** Build employee management, location management, and supplier management modules.

**Week 9-10:** Develop product catalog, inventory tracking, and stock adjustment features.

**Week 11-12:** Implement purchase order management and sales recording modules.

**Deliverable:** Functional core system with basic CRUD operations for all main entities.

### Phase 3: Advanced Features Development (Weeks 13-18)

**Week 13-14:** Develop stock transfer functionality with approval workflows and automatic inventory adjustments.

**Week 15-16:** Implement barcode scanning integration (USB and camera), label generation, and scanner settings.

**Week 17-18:** Build reporting module with dashboard, charts, PDF generation, and email notifications.

**Deliverable:** Complete system with all specified features and integrations.

### Phase 4: Testing and Quality Assurance (Weeks 19-21)

**Week 19:** Conduct unit testing, integration testing, and performance testing. Fix identified bugs and optimize system performance.

**Week 20:** Perform user acceptance testing (UAT) with CMPS staff. Gather feedback and make necessary adjustments.

**Week 21:** Conduct security audit, penetration testing, and final quality checks. Prepare system for production deployment.

**Deliverable:** Test reports, bug fix documentation, and system ready for deployment.

### Phase 5: Deployment and Training (Weeks 22-24)

**Week 22:** Deploy system to production environment. Configure production database, set up backups, and verify all integrations.

**Week 23:** Conduct on-site training sessions for CMPS staff at all four locations. Provide hands-on practice and answer questions.

**Week 24:** Monitor system performance, address any post-deployment issues, and ensure smooth transition to live operations.

**Deliverable:** Live production system, trained staff, and post-deployment support documentation.

### Phase 6: Post-Deployment Support (Weeks 25-26 and ongoing)

**Week 25-26:** Provide intensive support during the first two weeks of live operations. Monitor system usage, address user questions, and fix any issues that arise.

**Ongoing:** Continue support as per the maintenance agreement outlined in Section 12.

**Deliverable:** Stable production system with ongoing support.

### Key Milestones

| Milestone | Target Date | Description |
|-----------|-------------|-------------|
| Project Kickoff | Week 1 | Official project start, team introductions |
| Design Approval | Week 4 | Client approval of system design and specifications |
| Core System Demo | Week 12 | Demonstration of core functionality |
| Feature Complete | Week 18 | All features implemented and ready for testing |
| UAT Completion | Week 20 | User acceptance testing completed |
| Go-Live | Week 22 | System deployed to production |
| Training Complete | Week 24 | All staff trained and certified |

---

## 7. Roles and Responsibilities

### 7.1 Developer Responsibilities (Divalaser Software Solution)

**Project Management:** Divalaser will assign a dedicated project manager who will serve as the primary point of contact for CMPS. The project manager will coordinate all development activities, manage timelines, and provide regular progress updates.

**Software Development:** Divalaser will provide a team of experienced software developers, including frontend developers, backend developers, database specialists, and quality assurance engineers. The team will follow industry best practices and agile development methodologies.

**Technical Architecture:** Divalaser will design and implement a robust, scalable system architecture that meets current needs and accommodates future growth. All technical decisions will be documented and communicated to CMPS.

**Quality Assurance:** Divalaser will conduct comprehensive testing at all stages of development, including unit testing, integration testing, performance testing, and security testing. All bugs will be tracked, prioritized, and resolved before deployment.

**Documentation:** Divalaser will create and maintain all technical documentation, user manuals, and training materials. Documentation will be kept up-to-date throughout the project and delivered in both digital and printed formats.

**Training:** Divalaser will provide comprehensive training to CMPS staff, including hands-on sessions, video tutorials, and ongoing support during the transition period.

**Deployment:** Divalaser will handle all aspects of system deployment, including server configuration, database setup, security hardening, and performance optimization.

**Support:** Divalaser will provide technical support as outlined in Section 12, including bug fixes, system updates, and assistance with user questions.

### 7.2 Client Responsibilities (CMPS)

**Requirements Definition:** CMPS will provide clear and detailed requirements for the system, including workflows, business rules, and specific feature requests. CMPS will designate key stakeholders who can make decisions on behalf of the organization.

**Access and Resources:** CMPS will provide Divalaser with necessary access to facilities, existing systems (if applicable), and staff for requirements gathering and testing purposes.

**Timely Feedback:** CMPS will review deliverables promptly and provide feedback within agreed-upon timeframes. Delays in feedback may impact the project timeline.

**User Acceptance Testing:** CMPS will assign staff members to participate in user acceptance testing and provide feedback on system functionality, usability, and performance.

**Data Provision:** If data migration is required, CMPS will provide existing data in an agreed-upon format and ensure its accuracy and completeness.

**Training Participation:** CMPS will ensure that all relevant staff members participate in training sessions and complete any required certification programs.

**Infrastructure:** CMPS will ensure that adequate internet connectivity, computers, and other necessary hardware are available for system use.

**Change Approval:** CMPS will designate an authorized representative who can approve changes to project scope, timeline, or budget.

### 7.3 Joint Responsibilities

**Communication:** Both parties will maintain open and transparent communication throughout the project. Regular meetings will be scheduled to discuss progress, address concerns, and make decisions.

**Risk Management:** Both parties will identify and mitigate project risks collaboratively. Any issues that may impact timeline, budget, or quality will be escalated immediately.

**Change Management:** Both parties will follow the change management process outlined in Section 15 for any modifications to the agreed-upon scope.

---

## 8. Financial Terms

### 8.1 Project Cost

The total cost for the development, deployment, and initial support of the CMPS Pharmacy Management System is estimated based on the scope of work outlined in this agreement. The cost breakdown is as follows:

| Cost Component | Amount (USD) | Description |
|----------------|--------------|-------------|
| Requirements Analysis & Design | $8,000 | Requirements gathering, system design, UI/UX mockups |
| Core Development | $25,000 | Database design, backend API, frontend development |
| Advanced Features | $15,000 | Barcode integration, reporting, analytics, PDF generation |
| Testing & QA | $6,000 | Unit testing, integration testing, UAT, security audit |
| Deployment | $4,000 | Production setup, configuration, optimization |
| Training | $5,000 | On-site training sessions, materials, certification |
| Documentation | $3,000 | Technical docs, user manuals, admin guides |
| **Total Project Cost** | **$66,000** | Complete system development and deployment |

### 8.2 Payment Schedule

Payments will be made according to the following milestone-based schedule:

**Payment 1 (25% - $16,500):** Due upon signing of this Memorandum of Understanding. This payment covers project initiation, requirements analysis, and design phase.

**Payment 2 (25% - $16,500):** Due upon completion of Phase 2 (Core Development) and demonstration of core functionality to CMPS management.

**Payment 3 (25% - $16,500):** Due upon completion of Phase 3 (Advanced Features Development) and successful completion of user acceptance testing.

**Payment 4 (25% - $16,500):** Due upon successful deployment to production (Go-Live) and completion of initial training sessions.

### 8.3 Additional Costs

The following costs are not included in the project cost and will be billed separately if required:

**Hosting Fees:** Monthly hosting fees for the Manus platform (estimated at $50-100 per month depending on usage).

**Third-Party Services:** Any third-party services or API integrations not specified in the original scope (e.g., SMS notifications, payment gateway integrations).

**Hardware:** Computers, barcode scanners, printers, and other hardware required for system operation.

**Scope Changes:** Any features or modifications requested by CMPS that are outside the agreed-upon scope will be quoted separately and require written approval before implementation.

**Extended Support:** Support beyond the initial 6-month support period will be covered under a separate maintenance agreement (see Section 12).

### 8.4 Payment Terms

All payments shall be made in United States Dollars (USD) via bank transfer to the account specified by Divalaser Software Solution. Payments are due within 15 days of invoice date. Late payments may incur a penalty of 2% per month on the outstanding balance.

### 8.5 Taxes

All amounts specified in this agreement are exclusive of applicable taxes. CMPS shall be responsible for any value-added tax (VAT), sales tax, or other taxes imposed by the government of the Democratic Republic of Congo.

---

## 9. Intellectual Property Rights

### 9.1 Ownership of Custom Code

Upon full payment of all fees under this agreement, CMPS shall own all rights, title, and interest in the custom software code developed specifically for the CMPS Pharmacy Management System. This includes all source code, database schemas, custom components, and business logic created by Divalaser for this project.

### 9.2 Third-Party Components

The System incorporates certain open-source libraries and third-party components that are licensed under their respective open-source licenses (e.g., React, Express, PostgreSQL, Tailwind CSS). These components remain the property of their respective owners and are subject to their original license terms. CMPS acknowledges and agrees to comply with all applicable open-source licenses.

### 9.3 Developer Tools and Frameworks

Divalaser retains ownership of all proprietary development tools, frameworks, templates, and methodologies used in the creation of the System. These tools may be reused by Divalaser in other projects.

### 9.4 Documentation

All documentation created specifically for the CMPS Pharmacy Management System, including user manuals, technical documentation, and training materials, shall be owned by CMPS upon full payment.

### 9.5 Branding and Trademarks

CMPS retains all rights to its name, logo, trademarks, and branding elements. Divalaser may use CMPS name and logo only within the System interface and documentation with prior written approval from CMPS.

Divalaser retains the right to include a "Powered by Divalaser Software Solution" credit in the System footer and to use the project as a case study in its portfolio, subject to CMPS approval of the content.

### 9.6 Restrictions

Neither party shall reverse engineer, decompile, or disassemble any proprietary components owned by the other party without express written permission.

---

## 10. Confidentiality

### 10.1 Confidential Information

Both parties acknowledge that during the course of this project, they may have access to confidential information belonging to the other party. Confidential Information includes, but is not limited to:

**For CMPS:** Customer data, patient information, pricing strategies, supplier agreements, financial records, business processes, and strategic plans.

**For Divalaser:** Proprietary development methodologies, source code (prior to ownership transfer), trade secrets, and technical know-how.

### 10.2 Obligations

Each party agrees to:

- Maintain the confidentiality of all Confidential Information received from the other party
- Use Confidential Information solely for the purposes of this agreement
- Not disclose Confidential Information to any third party without prior written consent
- Limit access to Confidential Information to employees and contractors who have a legitimate need to know
- Implement reasonable security measures to protect Confidential Information from unauthorized access or disclosure

### 10.3 Exclusions

Confidential Information does not include information that:

- Is or becomes publicly available through no breach of this agreement
- Was rightfully in the receiving party's possession prior to disclosure
- Is independently developed by the receiving party without use of the Confidential Information
- Is required to be disclosed by law, regulation, or court order (with prior notice to the disclosing party)

### 10.4 Duration

The confidentiality obligations under this section shall survive for a period of five (5) years from the date of disclosure of the Confidential Information, or for as long as the information remains confidential, whichever is longer.

---

## 11. Data Protection and Privacy

### 11.1 Data Processing

Divalaser acknowledges that it may process personal data on behalf of CMPS during the course of system development, testing, and support. Divalaser agrees to:

- Process personal data only as necessary for the purposes of this agreement
- Implement appropriate technical and organizational measures to protect personal data
- Not transfer personal data outside the Democratic Republic of Congo without CMPS's prior written consent
- Assist CMPS in responding to data subject requests and regulatory inquiries
- Delete or return all personal data upon termination of this agreement, unless retention is required by law

### 11.2 Security Measures

The System will implement the following security measures to protect sensitive data:

**Authentication:** PIN-based authentication system with session management and automatic timeout after inactivity.

**Access Control:** Role-based access control to ensure users can only access data and features appropriate to their role.

**Audit Logging:** Comprehensive logging of all system activities, including user logins, data modifications, and administrative actions.

**Data Encryption:** All data transmitted between the user's browser and the server will be encrypted using SSL/TLS protocols.

**Database Security:** Database access will be restricted to authorized applications only, with strong password policies and regular security updates.

**Backup and Recovery:** Regular automated backups of all system data with secure off-site storage and tested recovery procedures.

### 11.3 Compliance

Both parties agree to comply with all applicable data protection laws and regulations in the Democratic Republic of Congo, including any requirements related to the handling of health-related information.

### 11.4 Data Breach Notification

In the event of a data breach or unauthorized access to personal data, Divalaser will notify CMPS within 24 hours of becoming aware of the breach and will cooperate fully in investigating and mitigating the breach.

---

## 12. System Maintenance and Support

### 12.1 Initial Support Period

Divalaser will provide comprehensive technical support for a period of six (6) months following the Go-Live Date at no additional cost. This initial support period includes:

**Bug Fixes:** Resolution of any software defects or errors that prevent the System from functioning as specified in the requirements.

**Technical Support:** Assistance with user questions, troubleshooting, and system configuration via email and phone support during business hours (Monday-Friday, 8:00 AM - 6:00 PM local time).

**System Updates:** Minor updates and patches to address security vulnerabilities, improve performance, or fix bugs.

**Performance Monitoring:** Regular monitoring of system performance and proactive identification of potential issues.

### 12.2 Response Times

During the initial support period, Divalaser commits to the following response times:

| Priority Level | Description | Response Time | Resolution Target |
|----------------|-------------|---------------|-------------------|
| **Critical** | System down, data loss, security breach | 2 hours | 24 hours |
| **High** | Major feature not working, significant performance degradation | 4 hours | 48 hours |
| **Medium** | Minor feature not working, workaround available | 8 hours | 5 business days |
| **Low** | Cosmetic issues, enhancement requests | 24 hours | 10 business days |

### 12.3 Extended Support Agreement

After the initial six-month support period, CMPS may enter into an extended support agreement with Divalaser. The terms of the extended support agreement will be negotiated separately but may include:

**Annual Maintenance Fee:** Estimated at 15-20% of the total project cost per year, covering ongoing support, updates, and enhancements.

**Service Level Agreement (SLA):** Defined response times, availability guarantees, and performance metrics.

**Feature Enhancements:** Development of new features and functionality as requested by CMPS.

**System Upgrades:** Major version upgrades to incorporate new technologies and capabilities.

### 12.4 Exclusions from Support

The following items are not covered under the support agreement:

- Issues caused by unauthorized modifications to the System by CMPS or third parties
- Problems resulting from hardware failures, network outages, or infrastructure issues outside Divalaser's control
- User training or re-training (beyond the initial training period)
- Data recovery due to user error or lack of proper backups
- Customizations or features not included in the original scope

---

## 13. Training and Knowledge Transfer

### 13.1 Training Program

Divalaser will provide a comprehensive training program to ensure CMPS staff can effectively use and administer the System. The training program includes:

**End-User Training:** Three full-day on-site training sessions covering all system features, workflows, and best practices. Training will be conducted in French and will include hands-on exercises and real-world scenarios.

**Administrator Training:** Specialized training for designated system administrators covering user management, system configuration, backup procedures, and basic troubleshooting.

**Train-the-Trainer:** Training for selected CMPS staff members who will serve as internal trainers and first-line support for other users.

### 13.2 Training Materials

Divalaser will provide the following training materials:

- User manual in French with step-by-step instructions and screenshots
- Video tutorials covering common tasks and workflows
- Quick reference guides and cheat sheets
- Hands-on exercises and practice scenarios
- Frequently Asked Questions (FAQ) document

### 13.3 Knowledge Transfer

Divalaser will conduct knowledge transfer sessions with CMPS technical staff (if applicable) covering:

- System architecture and design decisions
- Database schema and relationships
- API documentation and integration points
- Deployment procedures and environment configuration
- Troubleshooting common issues

### 13.4 Certification

All staff members who complete the training program will receive a certificate of completion. CMPS agrees to ensure that all users complete the required training before being granted access to the production system.

---

## 14. Quality Assurance

### 14.1 Quality Standards

Divalaser commits to delivering a high-quality system that meets industry standards and best practices. The System will be developed following these quality principles:

**Code Quality:** All code will be written following industry best practices, including proper naming conventions, code comments, error handling, and modular design.

**Testing:** Comprehensive testing at all levels, including unit tests, integration tests, and end-to-end tests. Test coverage will be maintained at a minimum of 70% for critical business logic.

**Performance:** The System will be optimized for performance, with page load times under 2 seconds for most operations and the ability to handle at least 50 concurrent users.

**Security:** The System will be developed following OWASP security guidelines, with regular security audits and penetration testing.

**Usability:** The user interface will be intuitive and user-friendly, following modern UX/UI design principles and accessibility standards.

### 14.2 Acceptance Criteria

The System will be considered acceptable when it meets the following criteria:

- All features specified in the requirements document are implemented and functional
- All critical and high-priority bugs identified during testing have been resolved
- User acceptance testing has been completed successfully with sign-off from CMPS
- System performance meets the specified benchmarks
- Security audit has been completed with no critical vulnerabilities
- All documentation has been delivered and approved by CMPS

### 14.3 User Acceptance Testing

CMPS will conduct user acceptance testing (UAT) during Phase 4 of the project. Divalaser will provide a UAT environment and support CMPS staff during the testing process. CMPS will have two weeks to complete UAT and provide feedback. Any issues identified during UAT will be prioritized and addressed before deployment.

### 14.4 Defect Resolution

Defects identified during development, testing, or the initial support period will be classified and resolved according to the priority levels defined in Section 12.2.

---

## 15. Change Management

### 15.1 Change Request Process

Any changes to the agreed-upon scope, timeline, or budget must follow this formal change request process:

**Step 1 - Request Submission:** CMPS submits a written change request describing the desired modification, the reason for the change, and any relevant details.

**Step 2 - Impact Analysis:** Divalaser reviews the change request and provides an impact analysis within 5 business days, including estimated cost, timeline impact, and technical implications.

**Step 3 - Approval:** CMPS reviews the impact analysis and decides whether to approve, reject, or modify the change request. Approval must be provided in writing by an authorized CMPS representative.

**Step 4 - Implementation:** Upon approval, Divalaser updates the project plan and implements the change. Progress updates will be provided as part of regular project communications.

### 15.2 Change Request Documentation

All approved change requests will be documented and tracked, including:

- Change request number and date
- Description of the change
- Reason for the change
- Impact on cost, timeline, and resources
- Approval signatures
- Implementation status

### 15.3 Emergency Changes

In cases where an emergency change is required to address a critical security vulnerability or system failure, Divalaser may implement the change immediately and document it retroactively. CMPS will be notified of emergency changes as soon as possible.

---

## 16. Dispute Resolution

### 16.1 Negotiation

In the event of any dispute, controversy, or claim arising out of or relating to this agreement, the parties agree to first attempt to resolve the matter through good-faith negotiations. Either party may initiate negotiations by providing written notice to the other party describing the nature of the dispute.

### 16.2 Mediation

If the dispute cannot be resolved through negotiation within 30 days, the parties agree to submit the matter to mediation. The parties will jointly select a neutral mediator and share the costs of mediation equally. The mediation will be conducted in Lubumbashi, Democratic Republic of Congo, or via video conference if mutually agreed.

### 16.3 Arbitration

If mediation does not result in a resolution within 60 days, either party may submit the dispute to binding arbitration in accordance with the arbitration rules of the Democratic Republic of Congo. The arbitration will be conducted by a single arbitrator agreed upon by both parties. The decision of the arbitrator will be final and binding on both parties.

### 16.4 Governing Law

This agreement shall be governed by and construed in accordance with the laws of the Democratic Republic of Congo, without regard to its conflict of law provisions.

### 16.5 Jurisdiction

The parties agree that the courts of Lubumbashi, Democratic Republic of Congo, shall have exclusive jurisdiction over any legal proceedings arising from this agreement, except where arbitration is required under Section 16.3.

---

## 17. Termination

### 17.1 Termination for Convenience

Either party may terminate this agreement for convenience by providing 30 days' written notice to the other party. In the event of termination for convenience:

- CMPS shall pay Divalaser for all work completed up to the date of termination
- Divalaser shall deliver all completed work products, documentation, and source code to CMPS
- Divalaser shall provide reasonable assistance to facilitate transition to another developer or in-house team (at CMPS's expense)

### 17.2 Termination for Cause

Either party may terminate this agreement immediately for cause if:

- The other party materially breaches this agreement and fails to cure the breach within 15 days of written notice
- The other party becomes insolvent, files for bankruptcy, or ceases business operations
- The other party engages in fraudulent or illegal activities related to this agreement

### 17.3 Effects of Termination

Upon termination of this agreement:

- All outstanding payments become immediately due and payable
- Each party shall return or destroy all Confidential Information belonging to the other party
- All licenses granted under this agreement shall terminate, except for CMPS's ownership of custom code (if fully paid)
- Sections 9 (Intellectual Property), 10 (Confidentiality), 16 (Dispute Resolution), and 19 (Warranties and Limitations) shall survive termination

### 17.4 Refunds

In the event of termination by CMPS for cause due to Divalaser's material breach, CMPS may be entitled to a partial refund of payments made for work not completed or not meeting the agreed-upon quality standards. The amount of any refund will be determined through the dispute resolution process outlined in Section 16.

---

## 18. Force Majeure

### 18.1 Definition

Neither party shall be liable for any failure or delay in performing its obligations under this agreement if such failure or delay is due to circumstances beyond its reasonable control, including but not limited to:

- Natural disasters (earthquakes, floods, hurricanes, pandemics)
- War, terrorism, civil unrest, or government actions
- Power outages, telecommunications failures, or internet disruptions
- Labor strikes or disputes
- Acts of God

### 18.2 Notification

The party affected by a force majeure event shall notify the other party in writing within 5 days of the event, describing the nature of the event and its expected impact on the ability to perform under this agreement.

### 18.3 Suspension of Obligations

During the period of force majeure, the affected party's obligations under this agreement shall be suspended to the extent that performance is prevented or delayed by the force majeure event. The parties will work together in good faith to minimize the impact of the event and resume normal operations as soon as possible.

### 18.4 Extended Force Majeure

If a force majeure event continues for more than 60 days, either party may terminate this agreement upon written notice to the other party. In such case, CMPS shall pay Divalaser for all work completed up to the date of termination.

---

## 19. Warranties and Limitations

### 19.1 Developer Warranties

Divalaser warrants that:

- The System will be developed using professional skill and care in accordance with industry standards
- The System will substantially conform to the specifications outlined in the requirements document
- Divalaser has the right to enter into this agreement and to grant the licenses and rights described herein
- The System will not infringe upon any third-party intellectual property rights (excluding open-source components)
- The System will be free from material defects for a period of 90 days following the Go-Live Date

### 19.2 Client Warranties

CMPS warrants that:

- CMPS has the authority to enter into this agreement and to provide all necessary approvals
- All information, data, and requirements provided to Divalaser are accurate and complete
- CMPS will comply with all applicable laws and regulations in the use of the System
- CMPS will not use the System for any illegal or unauthorized purposes

### 19.3 Disclaimer of Warranties

EXCEPT AS EXPRESSLY PROVIDED IN THIS AGREEMENT, DIVALASER MAKES NO OTHER WARRANTIES, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR NON-INFRINGEMENT. DIVALASER DOES NOT WARRANT THAT THE SYSTEM WILL BE ERROR-FREE OR THAT OPERATION WILL BE UNINTERRUPTED.

### 19.4 Limitation of Liability

TO THE MAXIMUM EXTENT PERMITTED BY LAW, DIVALASER'S TOTAL LIABILITY ARISING OUT OF OR RELATED TO THIS AGREEMENT SHALL NOT EXCEED THE TOTAL AMOUNT PAID BY CMPS TO DIVALASER UNDER THIS AGREEMENT. IN NO EVENT SHALL DIVALASER BE LIABLE FOR ANY INDIRECT, INCIDENTAL, CONSEQUENTIAL, SPECIAL, OR PUNITIVE DAMAGES, INCLUDING BUT NOT LIMITED TO LOSS OF PROFITS, LOSS OF DATA, OR BUSINESS INTERRUPTION, EVEN IF DIVALASER HAS BEEN ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.

### 19.5 Exceptions to Limitation

The limitation of liability in Section 19.4 shall not apply to:

- Damages caused by Divalaser's gross negligence or willful misconduct
- Breaches of confidentiality obligations
- Infringement of third-party intellectual property rights
- Liabilities that cannot be limited under applicable law

---

## 20. General Provisions

### 20.1 Entire Agreement

This Memorandum of Understanding, together with any attachments and amendments, constitutes the entire agreement between the parties with respect to the subject matter hereof and supersedes all prior or contemporaneous understandings, agreements, representations, and warranties, whether written or oral.

### 20.2 Amendments

This agreement may be amended or modified only by a written document signed by authorized representatives of both parties. Any amendments will be numbered sequentially and attached to this agreement.

### 20.3 Assignment

Neither party may assign this agreement or any rights or obligations hereunder without the prior written consent of the other party, except that Divalaser may assign this agreement to an affiliate or in connection with a merger, acquisition, or sale of substantially all of its assets.

### 20.4 Notices

All notices, requests, and other communications under this agreement shall be in writing and shall be deemed to have been duly given:

- When delivered personally
- When sent by email with confirmation of receipt
- Three days after being sent by registered or certified mail, return receipt requested
- One day after being sent by recognized overnight courier service

Notices shall be sent to the addresses specified in the signature section of this agreement or to such other address as either party may designate in writing.

### 20.5 Severability

If any provision of this agreement is found to be invalid, illegal, or unenforceable, the remaining provisions shall continue in full force and effect. The parties agree to replace any invalid provision with a valid provision that most closely approximates the intent and economic effect of the invalid provision.

### 20.6 Waiver

The failure of either party to enforce any provision of this agreement shall not be construed as a waiver of that provision or the right to enforce it in the future. Any waiver must be in writing and signed by the party granting the waiver.

### 20.7 Relationship of Parties

The parties are independent contractors. Nothing in this agreement shall be construed to create a partnership, joint venture, employment, or agency relationship between the parties. Neither party has the authority to bind the other party or to incur any obligation on its behalf.

### 20.8 Counterparts

This agreement may be executed in counterparts, each of which shall be deemed an original and all of which together shall constitute one and the same instrument. Electronic signatures shall be deemed valid and binding.

### 20.9 Language

This agreement is executed in English. In the event of any conflict between the English version and any translation, the English version shall prevail.

---

## 21. Signatures

By signing below, the authorized representatives of both parties acknowledge that they have read, understood, and agree to be bound by the terms and conditions of this Memorandum of Understanding.

---

### For DIVALASER SOFTWARE SOLUTION:

**Name:** ___________________________________

**Title:** ___________________________________

**Signature:** ___________________________________

**Date:** ___________________________________

**Address:**  
Divalaser Software Solution  
[Street Address]  
[City, Province]  
Democratic Republic of Congo

**Email:** bertintshisuaka25@gmail.com  
**Phone:** +1 (678) 979-6811

---

### For CMPS - PHARMACIE:

**Name:** ___________________________________

**Title:** ___________________________________

**Signature:** ___________________________________

**Date:** ___________________________________

**Address:**  
CMPS - Pharmacie  
Centre Médico-Pharmaceutique Spécialisé  
Lubumbashi, RD Congo

**Email:** cmps.pharma@gmail.com  
**Phone:** ___________________________________

---

**WITNESS:**

**Name:** ___________________________________

**Signature:** ___________________________________

**Date:** ___________________________________

---

## Attachments

The following documents are attached to and form part of this Memorandum of Understanding:

**Attachment A:** Detailed Requirements Specification  
**Attachment B:** System Architecture Diagram  
**Attachment C:** Database Schema Design  
**Attachment D:** User Interface Mockups  
**Attachment E:** Project Timeline (Gantt Chart)  
**Attachment F:** Payment Schedule and Invoice Template  
**Attachment G:** Change Request Form Template  
**Attachment H:** Support Ticket Form Template

---

**END OF MEMORANDUM OF UNDERSTANDING**

---

*This document was prepared by Divalaser Software Solution for CMPS - Pharmacie. For questions or clarifications, please contact Bertin Tshisuaka at bertintshisuaka25@gmail.com or +1 (678) 979-6811.*
