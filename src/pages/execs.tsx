import { Heading, Text, Checkbox, Flex, Select } from "@chakra-ui/react";
import PersonCard from "@components/cards/person-card";
import Layout from "@components/layout/layout";
import Link from "@components/link";
import MasonryLayout from "@components/masonry/masonry-layout";
import { GetStaticProps, NextPage } from "next";
import NothingHereWrapper from "@components/latest/nothing-here-wrapper";
import { trpc } from "@lib/trpc";
import RequiredUserWrapper from "@components/required-user-wrapper";
import { getSsgCaller } from "@lib/ssg-helper";
import { useIsFormer } from "@hooks/useIsFormer";
import { OnBottom } from "@components/on-bottom";
import { useState } from "react";

const Execs: NextPage = () => {
  const execsQuery = trpc.person.getInfinite.useInfiniteQuery(
    {
      who: "execs",
    },
    {
      getNextPageParam: (current) => current.nextCursor,
    }
  );
  const execs = execsQuery.data?.pages.map((page) => page.people).flat();

  const { isFormer } = useIsFormer();

  const [execsShown, setExecsShown] = useState<"current" | "former" | "both">("current");

  return (
    <Layout pageIndex={3} alignItems="center">
      <Heading>Hall of Execs</Heading>
      <Text mb="3rem">
        Holier than{" "}
        <Link href="/people" textDecor="underline">
          thou
        </Link>
      </Text>
      <Flex justifyContent="center" w="100%">
        <Text>People shown: </Text>
        <Select
          value={execsShown}
          variant="flushed"
          borderColor="black"
          w="25rem"
          onChange={(e) => {setExecsShown(e.target.value as "current" | "former" | "both");}}>
          <option value="former">Only former execs</option>
          <option value="current">Only current execs</option>
          <option value="both">All execs</option>
        </Select>
      </Flex>
      <NothingHereWrapper valid={(execs || []).length > 0}>
        <OnBottom onBottom={() => execsQuery.fetchNextPage()}>
          <MasonryLayout numItems={execs?.length}>
            {execs?.filter((exec) => (((execsShown == "former") && isFormer(exec.gradYear)) || ((execsShown == "current") && !isFormer(exec.gradYear)) || (execsShown == "both"))).map((exec, i) => (
              <PersonCard {...exec} key={i} styles={{ mb: "2rem" }} />
            ))}
          </MasonryLayout>
        </OnBottom>

        {execsQuery.hasNextPage ? <Text>Loading more people...</Text> : <></>}
      </NothingHereWrapper>
    </Layout>
  );
};

export const getStaticProps: GetStaticProps = async () => {
  const ssg = await getSsgCaller();

  await ssg.person.getInfinite.prefetchInfinite({
    who: "execs",
  });

  return {
    props: { trpcState: ssg.dehydrate() },
    revalidate: 3600,
  };
};

export default Execs;
