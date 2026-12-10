/*
 * CSCI2720/ESTR2106 Course Project - CourtSide HK
 * @group   Group 20
 * @members IAMSIRIBUL Natchavadee (1155253453), PUN Hou Hin (1155244162), SRIROTH Poonyapat (1155205059), WATANALAORSOMBUN Pitchapa (1155206231)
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
