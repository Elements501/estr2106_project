/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group [GROUP_NO]
 * @members [FULL NAME 1 (SID 1)], [FULL NAME 2 (SID 2)], [FULL NAME 3 (SID 3)], [FULL NAME 4 (SID 4)]
 *
 * Admin: the feedback inbox on its own page.
 */
import { PageHeader } from '../components/Common';
import { FeedbackInbox } from '../components/FeedbackInbox';

export default function AdminFeedbackView() {
  return (
    <div className="page">
      <PageHeader title="Feedback" icon="message">Messages users sent about wrong programme details, facility issues and website problems.</PageHeader>
      <FeedbackInbox />
    </div>
  );
}
