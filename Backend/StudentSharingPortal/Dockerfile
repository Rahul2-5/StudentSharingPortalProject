FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /build
COPY pom.xml .
COPY src src
# Render is often refused by Maven's own server (429), so this uses Google's copy of it
RUN echo '<settings><mirrors><mirror><id>google</id><mirrorOf>central</mirrorOf><url>https://maven-central.storage-download.googleapis.com/maven2/</url></mirror></mirrors></settings>' > settings.xml \
 && mvn -s settings.xml -q -B -DskipTests -Djavacpp.platform=linux-x86_64 package
# An unpacked app starts much faster than one big jar
RUN mkdir unpacked /app && cd unpacked && jar xf ../target/*.jar \
 && mv BOOT-INF/lib /app/lib && jar cf /app/app.jar -C BOOT-INF/classes .

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app .
# Start once without a database and keep the loaded classes, so that every later start is quicker
RUN java -XX:ArchiveClassesAtExit=app.jsa -XX:+UseSerialGC -Dspring.context.exit=onRefresh -cp "app.jar:lib/*" \
    com.project.StudentSharingPortal.StudentSharingPortalApplication \
    --spring.datasource.url=jdbc:postgresql://localhost/none \
    --spring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect \
    --spring.jpa.hibernate.ddl-auto=none \
    --spring.jpa.properties.hibernate.boot.allow_jdbc_metadata_access=false
CMD ["java", "-XX:SharedArchiveFile=app.jsa", "-XX:+UseSerialGC", "-XX:TieredStopAtLevel=1", "-Xss512k", "-Xmx192m", \
     "-cp", "app.jar:lib/*", "com.project.StudentSharingPortal.StudentSharingPortalApplication"]
